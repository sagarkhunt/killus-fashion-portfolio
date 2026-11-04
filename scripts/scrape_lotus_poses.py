import urllib.request
import re
import json
import time
import os

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

def extract_images_from_url(url):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            if res.status != 200:
                print(f"Non-200 status {res.status} for {url}")
                return []
            content = res.read().decode("utf-8", errors="ignore")
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return []

    # First look inside .thumbs-slider or swiper-wrapper if possible, or all product images
    # Look for img tags with src or data-src matching lotusimall Product 3958
    found_urls = re.findall(r'https://img\.lotusimall\.com/lotusimall/(?:tr:[^/]+/)?Product/3958/uc_[a-zA-Z0-9_]+\.png', content)
    
    unique_cleaned = []
    for raw in found_urls:
        clean = re.sub(r'/+tr:[^/]+/', '/', raw)
        clean = re.sub(r'([^:])/{2,}', r'\1/', clean)
        if clean not in unique_cleaned:
            unique_cleaned.append(clean)
            
    return unique_cleaned

if __name__ == "__main__":
    test_url = "https://lotusimall.com/Product/3618382/killus-fashion/boys-clothing/clothing-sets/boys-ribbed-mandarin-collar-half-sleeve-shirt-with-shorts-co-ord-set-black-and-beige"
    imgs = extract_images_from_url(test_url)
    print(f"Test found {len(imgs)} images:")
    for i, img in enumerate(imgs):
        print(f"  {i+1}: {img}")
