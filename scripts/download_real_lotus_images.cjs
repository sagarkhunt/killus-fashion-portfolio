const fs = require('fs');
const path = require('path');
const { execSync, exec } = require('child_process');

const REAL_DIR = path.join(__dirname, '../public/assets/kids/real');
fs.mkdirSync(REAL_DIR, { recursive: true });

const lotus = JSON.parse(execSync('git show HEAD:src/data/lotus_products.json').toString());
const galleries = JSON.parse(execSync('git show HEAD:src/data/extracted_galleries.json').toString());

// Build unique download jobs: for each product, collect unique gallery URLs with primary first
const tasks = [];
const urlToLocalPath = new Map();

for (const p of lotus) {
  const numId = p.id.replace('lotus-', '');
  const rawList = [p.image, ...(galleries[p.id] || p.gallery || [])].filter(Boolean);
  const uniqueUrls = Array.from(new Set(rawList));

  uniqueUrls.forEach((url, idx) => {
    const filename = `lotus_${numId}_${idx + 1}.jpg`;
    const localRel = `/assets/kids/real/${filename}`;
    const localAbs = path.join(REAL_DIR, filename);
    urlToLocalPath.set(url, localRel);
    tasks.push({ url, localAbs, localRel, productId: p.id, idx });
  });
}

function downloadOne(task) {
  return new Promise((resolve) => {
    if (fs.existsSync(task.localAbs) && fs.statSync(task.localAbs).size > 15000) {
      return resolve({ ok: true, cached: true, task });
    }
    const tmpFile = `${task.localAbs}.raw`;
    const cmd = `curl -sL --retry 2 --max-time 25 "${task.url}" -o "${tmpFile}" && sips -Z 1200 -s format jpeg -s formatOptions 88 "${tmpFile}" --out "${task.localAbs}" >/dev/null 2>&1 && rm -f "${tmpFile}"`;
    exec(cmd, { timeout: 35000 }, (err) => {
      if (err || !fs.existsSync(task.localAbs) || fs.statSync(task.localAbs).size < 10000) {
        try {
          if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
          if (fs.existsSync(task.localAbs) && fs.statSync(task.localAbs).size < 10000) {
            fs.unlinkSync(task.localAbs);
          }
        } catch {}
        return resolve({ ok: false, task });
      }
      resolve({ ok: true, cached: false, task });
    });
  });
}

(async () => {
  console.log(`Downloading ${tasks.length} authentic HD photoshoot images across ${lotus.length} products...`);
  const CONCURRENCY = 10;
  let completed = 0;
  let succeeded = 0;
  const failed = [];

  for (let i = 0; i < tasks.length; i += CONCURRENCY) {
    const batch = tasks.slice(i, i + CONCURRENCY);
    const res = await Promise.all(batch.map(downloadOne));
    for (const r of res) {
      completed++;
      if (r.ok) succeeded++;
      else failed.push(r.task);
    }
    if (completed % 50 === 0 || completed === tasks.length) {
      console.log(`Progress: ${completed}/${tasks.length} (${succeeded} ok, ${failed.length} failed)`);
    }
  }

  // Retry failed once sequentially with longer timeout
  if (failed.length > 0) {
    console.log(`Retrying ${failed.length} failed downloads...`);
    const stillFailed = [];
    for (const t of failed) {
      const r = await downloadOne(t);
      if (!r.ok) stillFailed.push(t.url);
    }
    if (stillFailed.length > 0) {
      console.log(`Still failed (${stillFailed.length}):`, stillFailed.slice(0, 10));
    }
  }

  const realFiles = fs.readdirSync(REAL_DIR).filter((f) => f.endsWith('.jpg'));
  console.log(`Finished! ${realFiles.length}/${tasks.length} crisp 1200px real photos saved in ${REAL_DIR}`);
})();
