/* =============================================================
   ACCESSIBLE CERTIFICATE LIGHTBOX
   Full-resolution certificate images are requested only on click.
   ============================================================= */
(function () {
  'use strict';

  var modal = document.getElementById('certificateModal');
  var image = document.getElementById('certificateModalImage');
  var title = document.getElementById('certificateModalTitle');
  if (!modal || !image || !title) return;

  var dialog = modal.querySelector('.certificate-modal__dialog');
  var closeButton = modal.querySelector('.certificate-modal__close');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('.cert-trigger'));
  var lastFocus = null;
  var closeTimer = 0;

  function openCertificate(trigger) {
    var src = trigger.getAttribute('data-cert-src');
    if (!src) return;

    window.clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    title.textContent = trigger.getAttribute('data-cert-title') || 'Certificate preview';
    image.alt = trigger.getAttribute('data-cert-alt') || title.textContent;
    image.classList.remove('is-loaded');
    image.src = src;

    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cert-modal-open');
    requestAnimationFrame(function () {
      modal.classList.remove('is-image-loaded');
      modal.classList.add('is-open');
      closeButton.focus({ preventScroll: true });
    });
  }

  function closeCertificate() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cert-modal-open');
    closeTimer = window.setTimeout(function () {
      image.classList.remove('is-loaded');
      image.removeAttribute('src');
      image.alt = '';
    }, 380);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () { openCertificate(trigger); });
  });

  image.addEventListener('load', function () { image.classList.add('is-loaded'); modal.classList.add('is-image-loaded'); });
  image.addEventListener('error', function () {
    image.alt = 'The certificate preview could not be loaded.';
    image.classList.add('is-loaded');
    modal.classList.add('is-image-loaded');
  });

  Array.prototype.slice.call(modal.querySelectorAll('[data-cert-close]')).forEach(function (control) {
    control.addEventListener('click', closeCertificate);
  });

  document.addEventListener('keydown', function (event) {
    if (!modal.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCertificate();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      closeButton.focus();
    }
  });

})();
