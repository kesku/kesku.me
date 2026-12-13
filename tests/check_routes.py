"""Check an nginx origin or the public site without following redirects."""

from http.client import HTTPConnection, HTTPSConnection
import sys
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET


def check(origin):
    server = urlsplit(origin)
    connection = HTTPSConnection if server.scheme == "https" else HTTPConnection

    def get(path, status=200, accept="text/html"):
        client = connection(server.netloc, timeout=10)
        try:
            client.request("GET", path, headers={"Host": "kesku.me", "Accept": accept})
            response = client.getresponse()
            assert response.status == status, (path, response.status, status)
            return response.headers, response.read().decode()
        finally:
            client.close()

    for path, destination in [("/about", "/"), ("/about/", "/"), ("/projects", "/projects/")]:
        headers, _ = get(path, 301)
        assert headers["Location"] == "https://kesku.me" + destination, (path, headers["Location"])

    get("/missing-kesku-route/", 404)
    get("/missing-kesku-route.md", 404)
    _, sitemap = get("/sitemap-0.xml")
    urls = {node.text for node in ET.fromstring(sitemap).findall("{*}url/{*}loc")}
    _, index = get("/llms.txt")
    for path, twin in [("/", "/index.md"), ("/projects/", "/projects.md")]:
        canonical = "https://kesku.me" + path
        _, html = get(path)
        assert canonical in urls and f'href="{canonical}" rel="canonical"' in html, path
        assert 'href="/projects/"' in html and "noindex" not in html, path
        assert f'href="{twin}" rel="alternate"' in html and "https://kesku.me" + twin in index, twin
        headers, markdown = get(twin)
        assert headers.get_content_type() == "text/markdown", twin
        headers, negotiated = get(path, accept="text/markdown")
        assert headers.get_content_type() == "text/markdown" and negotiated == markdown, path
        vary = ",".join(headers.get_all("Vary", []))
        assert "accept" in {name.strip().lower() for name in vary.split(",")}, path
        if path == "/projects/":
            assert "https://github.com/kesku/duo-workspace" in markdown
            for repo in [
                "exa-labs/exa-mcp-server",
                "exa-labs/exa-py",
                "exa-labs/exa-js",
                "perplexityai/perplexity-py",
                "perplexityai/perplexity-node",
                "langchain-ai/langchain",
                "n8n-io/n8n",
                "exa-labs/n8n-integration",
            ]:
                assert f'href="https://github.com/{repo}"' in html
                assert f"[{repo}](https://github.com/{repo})" in markdown
            assert "/pull/" not in html and "/pull/" not in markdown
    print(f"Routes, sitemap and Markdown passed for {origin}")


if __name__ == "__main__":
    check(sys.argv[1])
