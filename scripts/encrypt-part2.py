"""Encrypt the Part II reader chapters for the site.

Usage:  PART2_CODE='the access code' python3 scripts/encrypt-part2.py SRC_DIR [--new-salt]

SRC_DIR holds plaintext chapter-26.json … chapter-55.json (never commit those).
Writes data/chapters/p2/chapter-N.enc.json and data/chapters/p2/access.json.
The browser side is js/part2-access.js. A new code (or --new-salt) means every
chapter must be re-encrypted; old stored keys in browsers then stop working.
"""
import base64, glob, json, os, re, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

OUT = os.path.join(os.path.dirname(__file__), '..', 'data', 'chapters', 'p2')
ITER = 250_000
CHECK_TEXT = 'the-unfolding:part-2'

b64 = lambda b: base64.b64encode(b).decode()

def main():
    code = os.environ.get('PART2_CODE', '').strip()
    if not code or len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    acc_path = os.path.join(OUT, 'access.json')
    if os.path.exists(acc_path) and '--new-salt' not in sys.argv:
        salt = base64.b64decode(json.load(open(acc_path))['salt'])
    else:
        salt = os.urandom(16)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(code.encode())
    aes = AESGCM(key)

    def enc(text):
        iv = os.urandom(12)
        return {'iv': b64(iv), 'ct': b64(aes.encrypt(iv, text.encode(), None))}

    os.makedirs(OUT, exist_ok=True)
    json.dump({'salt': b64(salt), 'iter': ITER, 'checkText': CHECK_TEXT, 'check': enc(CHECK_TEXT)},
              open(acc_path, 'w'), indent=1)
    n = 0
    for f in sorted(glob.glob(os.path.join(src, 'chapter-*.json'))):
        num = int(re.search(r'chapter-(\d+)\.json$', f).group(1))
        if num < 26: continue
        data = json.load(open(f))
        json.dump(enc(json.dumps(data, ensure_ascii=False, separators=(',', ':'))),
                  open(os.path.join(OUT, f'chapter-{num}.enc.json'), 'w'))
        n += 1
    print(f'encrypted {n} chapters into {os.path.normpath(OUT)}')

if __name__ == '__main__':
    main()
