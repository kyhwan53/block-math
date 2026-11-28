"""같은 와이파이의 휴대폰/태블릿에서 바로 열어 보기용 서버.

실행:  py serve.py          (끝내려면 Ctrl+C)
       py serve.py 8080     (포트 바꾸기)

- PC와 휴대폰이 '같은 와이파이'에 있어야 합니다.
- 처음 실행할 때 Windows 방화벽 창이 뜨면 '개인 네트워크' 허용을 누르세요.
- 이 방식(http)은 바로 열어 보기만 됩니다. 오프라인 실행·앱 설치는
  GitHub Pages 같은 https 주소에서만 됩니다 (배포방법.md 참고).
"""
import functools
import http.server
import socket
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


def lan_ip() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # 실제로 보내지는 않음. 이 PC의 와이파이 주소만 알아냄
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # 고친 내용이 휴대폰에 바로 보이게
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # 접속 기록은 생략


def print_qr(url: str):
    try:
        import qrcode  # 선택: py -m pip install qrcode
    except ImportError:
        print("  (QR 코드도 보고 싶으면:  py -m pip install qrcode)")
        return
    qr = qrcode.QRCode(border=1)
    qr.add_data(url)
    qr.print_ascii(invert=True)


if __name__ == "__main__":
    url = f"http://{lan_ip()}:{PORT}/"
    handler = functools.partial(Handler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("0.0.0.0", PORT), handler) as httpd:
        print()
        print("  블록 수학 왕국 서버가 켜졌어요!")
        print(f"  PC에서:      http://localhost:{PORT}/")
        print(f"  휴대폰에서:  {url}   ← 같은 와이파이에서 크롬/사파리 주소창에 입력")
        print()
        print_qr(url)
        print("  끝내려면 Ctrl+C")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n  서버를 껐어요.")
