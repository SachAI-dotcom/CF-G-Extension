const tog = document.getElementById('tog');
    const lbl = document.getElementById('lbl');
    tog.addEventListener('change', () => {
      lbl.textContent = tog.checked ? 'Enabled' : 'Disabled';
      lbl.className = 'toggle-label' + (tog.checked ? ' on' : '');
});