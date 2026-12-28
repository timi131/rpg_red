FROM python:3.12-slim
WORKDIR /app
COPY index.html play-4.4.1.html play-4.4.2.html play-4.4.3.html play-4.5.html play-4.5.1.html play-4.6.html play-4.7.html play-4.7.1.html play-4.8.0.html play-4.9.0.html play-5.0.0.html play-5.1.0.html launch-5.1.0.html play-5.2.0.html launch-5.2.0.html play-5.3.0.html launch-5.3.0.html play-5.4.0.html launch-5.4.0.html manifest.webmanifest service-worker.js server.py ./
COPY assets ./assets
RUN useradd --uid 10001 --create-home game && mkdir /data && chown game:game /data
USER 10001
ENV GAME_DB=/data/georgrand.sqlite3 PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s CMD ["python","-c","import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/api/health',timeout=3)"]
CMD ["python","server.py"]
