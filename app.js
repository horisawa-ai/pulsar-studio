(() => {
  'use strict';

  const copyStatus = document.querySelector('[data-copy-status]');
  let lastCopy = 0;

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Some embedded browsers deny clipboard access but allow selection copy.
      }
    }
    const focused = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset:auto auto 0 -9999px;opacity:0;';
    document.body.append(field);
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    }
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy-target]');
    if (!button) return;
    const target = document.getElementById(button.dataset.copyTarget.replace(/^#/, ''));
    if (!target) return;
    const value = typeof target.value === 'string' ? target.value : (target.innerText || target.textContent);
    if (!value.trim()) return;
    const attempt = ++lastCopy;
    const copied = await copyText(value.trim());
    if (attempt !== lastCopy) return;
    const message = copied ? 'Texto copiado.' : 'Selecione o texto e use Copiar no seu aparelho.';
    if (copyStatus) copyStatus.textContent = message;
    if (copied) {
      const existing = button.querySelector('[data-copy-notice]');
      if (existing) existing.remove();
      const notice = document.createElement('span');
      notice.dataset.copyNotice = '';
      notice.setAttribute('aria-hidden', 'true');
      notice.textContent = ' ✓';
      button.append(notice);
      setTimeout(() => notice.remove(), 1800);
    } else if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      target.focus();
      target.select();
    } else {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  });

  const tasks = Array.from(document.querySelectorAll('input[type="checkbox"][data-task]'));
  const taskCount = document.querySelector('[data-task-count]');
  const storageKey = 'pulsar-central:checklist:v1:';
  function renderTasks() {
    if (taskCount) {
      const completed = tasks.filter(input => input.checked).length;
      taskCount.textContent = completed + ' de ' + tasks.length + ' concluídas';
    }
  }
  function loadTasks() {
    try {
      for (const input of tasks) {
        input.checked = localStorage.getItem(storageKey + input.dataset.task) === '1';
      }
    } catch { /* The checklist is still usable in memory when storage is blocked. */ }
    renderTasks();
  }
  for (const input of tasks) {
    input.addEventListener('change', () => {
      try {
        localStorage.setItem(storageKey + input.dataset.task, input.checked ? '1' : '0');
      } catch { /* Preserve the current choice for this visit. */ }
      renderTasks();
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(storageKey)) loadTasks();
  });
  loadTasks();

  const installButton = document.querySelector('[data-install]');
  const installHelp = document.querySelector('[data-install-help]');
  const standalone = window.matchMedia('(display-mode: standalone)');
  const isInstalled = () => standalone.matches || navigator.standalone === true;
  let installPrompt = null;

  function showInstallHelp(text) {
    if (!installHelp) return;
    installHelp.hidden = false;
    installHelp.textContent = text;
  }
  function renderInstalled() {
    if (isInstalled() && installButton) installButton.hidden = true;
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (!installButton) return;
    event.preventDefault();
    installPrompt = event;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (installButton) installButton.hidden = true;
    showInstallHelp('Central instalada.');
  });
  standalone.addEventListener?.('change', renderInstalled);
  renderInstalled();

  installButton?.addEventListener('click', async () => {
    if (isInstalled()) {
      showInstallHelp('A Central já está aberta como aplicativo.');
      return;
    }
    if (installPrompt) {
      const currentPrompt = installPrompt;
      installPrompt = null;
      try {
        await currentPrompt.prompt();
        const result = await currentPrompt.userChoice;
        if (result.outcome === 'accepted') {
          showInstallHelp('Instalação solicitada ao navegador.');
          return;
        }
        showInstallHelp('Você pode instalar a Central depois pelo menu do navegador.');
        return;
      } catch { /* Offer manual instructions when the native prompt is unavailable. */ }
    }
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      showInstallHelp('No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Se esta página estiver dentro de outro aplicativo, abra-a primeiro no Safari.');
    } else if (/Android/.test(ua)) {
      showInstallHelp('Abra a Central no Chrome. No menu de três pontos, procure Instalar aplicativo ou Adicionar à tela inicial.');
    } else {
      showInstallHelp('Abra a Central em uma aba própria do navegador. No Chrome ou Edge, procure a opção de instalação na barra de endereço ou no menu. No Safari do Mac, use Arquivo e Adicionar ao Dock, se disponível.');
    }
  });

  const offlineStatus = document.querySelector('[data-offline-status]');
  let materialsCached = false;
  function updateOfflineStatus() {
    if (!offlineStatus) return;
    offlineStatus.textContent = materialsCached
      ? (navigator.onLine ? 'Materiais disponíveis offline neste aparelho.' : 'Você está offline. Os materiais salvos continuam disponíveis.')
      : (navigator.onLine ? '' : 'Você está offline. Alguns materiais podem precisar de internet.');
  }
  window.addEventListener('online', updateOfflineStatus);
  window.addEventListener('offline', updateOfflineStatus);
  updateOfflineStatus();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    const askWorker = worker => worker?.postMessage({ type: 'pulsar:cache-status' });
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data?.type === 'pulsar:cached') {
        materialsCached = event.data.ready === true;
        updateOfflineStatus();
      }
    });
    let hasController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      askWorker(navigator.serviceWorker.controller);
      if (hasController && !document.getElementById('pulsar-update')) {
        const button = document.createElement('button');
        button.id = 'pulsar-update';
        button.type = 'button';
        button.className = 'app-update';
        button.textContent = 'Abrir a versão atualizada';
        button.addEventListener('click', () => window.location.reload());
        document.body.append(button);
      }
      hasController = true;
    });
    navigator.serviceWorker.register(new URL('./sw.js', document.baseURI), {updateViaCache: 'none'}).then(() => {
      navigator.serviceWorker.ready.then(registration => askWorker(registration.active));
    }).catch(() => { /* Files can still be downloaded normally when online. */ });
  }
})();
