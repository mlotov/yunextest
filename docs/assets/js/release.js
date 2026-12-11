(() => {
  'use strict';

  const versionElement = document.getElementById('releaseVersion');
  const sizeElement = document.getElementById('releaseSize');

  async function loadRelease() {
    try {
      const response = await fetch(
        'https://api.github.com/repos/mlotov/yunex/releases/latest',
        {
          headers: {
            Accept: 'application/vnd.github+json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API: ${response.status}`);
      }

      const release = await response.json();

      if (release.tag_name) {
        versionElement.textContent =
          release.tag_name.replace(/^v/i, '');
      }

      const installer = (release.assets || []).find((asset) => {
        return asset.name === 'Yunex-Setup.exe';
      });

      if (installer && installer.size) {
        const size = installer.size / 1024 / 1024;
        sizeElement.textContent = `${size.toFixed(1)} МБ`;
      }
    } catch {
      versionElement.textContent = 'Latest';
      sizeElement.textContent = 'GitHub';
    }
  }

  loadRelease();
})();
