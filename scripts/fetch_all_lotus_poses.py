import urllib.request
import re
import json
import time
import os

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

def extract_poses(url):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            if res.status != 200:
                print(f"  [WARN] Status {res.status}")
                return []
            content = res.read().decode("utf-8", errors="ignore")
    except Exception as e:
        print(f"  [ERROR] {e}")
        return []

    # Limit search to product gallery / media section before variant-picker
    section = content.split("variant-picker")[0] if "variant-picker" in content else content
    if "tf-product-media" in section:
        section = section[section.find("tf-product-media"):]

    # Match all uc_ image filenames
    raw_matches = re.findall(r"uc_[0-9]{14}_[a-zA-Z0-9]+\.png", section)
    
    unique_poses = []
    for m in raw_matches:
        full_url = f"https://img.lotusimall.com/lotusimall/Product/3958/{m}"
        if full_url not in unique_poses:
            unique_poses.append(full_url)

    # Fallback if section isolation caught nothing: look for any uc_ in whole page before color variant list
    if not unique_poses:
        all_matches = re.findall(r"uc_[0-9]{14}_[a-zA-Z0-9]+\.png", content)
        for m in all_matches:
            full_url = f"https://img.lotusimall.com/lotusimall/Product/3958/{m}"
            if full_url not in unique_poses:
                unique_poses.append(full_url)
                
    return unique_poses

def main():
    json_path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "lotus_products.json")
    with open(json_path, "r", encoding="utf-8") as f:
        products = json.load(f)

    print(f"Loaded {len(products)} products from {json_path}")

    results = {}
    updated_products = []

    for i, prod in enumerate(products):
        p_id = prod["id"]
        p_name = prod["name"]
        lotus_url = prod.get("lotusUrl")

        print(f"[{i+1}/{len(products)}] Fetching {p_id}: {p_name[:50]}...")
        if not lotus_url:
            print(f"  No lotusUrl for {p_id}, using existing gallery")
            poses = prod.get("gallery", [prod["image"]])
        else:
            poses = extract_poses(lotus_url)
            if not poses:
                print(f"  No poses extracted from URL, falling back to base image")
                poses = prod.get("gallery", [prod["image"]])
            else:
                print(f"  -> Found {len(poses)} photoshoot poses")

        # Ensure base image is first pose if not present
        base_img = prod.get("image")
        if base_img and base_img not in poses:
            poses.insert(0, base_img)

        results[p_id] = poses

        # Update product dict
        prod_copy = dict(prod)
        prod_copy["gallery"] = poses
        updated_products.append(prod_copy)

        # Gentle pause to avoid flooding
        time.sleep(0.15)

    # Write updated lotus_products.json
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(updated_products, f, indent=2, ensure_ascii=False)
    print(f"\nSuccessfully updated {json_path} with all poses!")

    # Write pose galleries json for easy inspection
    galleries_json_path = os.path.join(os.path.dirname(__file__), "..", "src", "data", "extracted_galleries.json")
    with open(galleries_json_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    print(f"Saved gallery mapping to {galleries_json_path}")

    # Summary
    total_poses = sum(len(v) for v in results.values())
    avg_poses = total_poses / len(results) if results else 0
    min_poses = min(len(v) for v in results.values()) if results else 0
    max_poses = max(len(v) for v in results.values()) if results else 0
    print(f"\nSUMMARY:")
    print(f"Total Products: {len(results)}")
    print(f"Total Photoshoot Poses: {total_poses}")
    print(f"Average Poses Per Product: {avg_poses:.1f}")
    print(f"Min Poses: {min_poses}, Max Poses: {max_poses}")

if __name__ == "__main__":
    main()
