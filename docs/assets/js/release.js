(() => {
  "use strict";

  const versionElement = document.getElementById("releaseVersion");
  const sizeElement = document.getElementById("releaseSize");

  if (!versionElement || !sizeElement) return;

  const RELEASE_URL =
    "https://api.github.com/repos/mlotov/yunex/releases/latest";

  function formatSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "GITHUB";

    const megabytes = bytes / (1024 * 1024);

    if (megabytes >= 1) {
      return `${megabytes.toFixed(1)} MB`;
    }

    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  async function loadRelease() {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(RELEASE_URL, {
        headers: {
          Accept: "application/vnd.github+json"
        },
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`GitHub API: ${response.status}`);
      }

      const release = await response.json();

      if (release.tag_name || release.name) {
        versionElement.textContent = release.tag_name || release.name;
      }

      const assets = Array.isArray(release.assets) ? release.assets : [];

      const installer =
        assets.find((asset) => asset.name === "Yunex-Setup.exe") ||
        assets.find((asset) => /\.exe$/i.test(asset.name));

      if (installer) {
        sizeElement.textContent = formatSize(installer.size);
      }
    } catch (error) {
      // При недоступном API остаются значения LATEST и GITHUB.
      console.info("Информация о релизе временно недоступна.", error);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  loadRelease();
})();
