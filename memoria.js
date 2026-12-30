// Le frasi del primo schermo: una sola risposta aperta alla volta.
{
  const frasi = [...document.querySelectorAll('.frase')];
  const apri = n => frasi.forEach((f, i) => {
    f.setAttribute('aria-expanded', String(i === n));
    f.nextElementSibling.classList.toggle('su', i === n);
  });
  frasi.forEach((f, n) => f.addEventListener('click', () => {
    const prima = f.getBoundingClientRect().top;
    apri(n);
    scrollBy({ top: f.getBoundingClientRect().top - prima, behavior: 'instant' }); // sul telefono la frase toccata resta ferma
  }));
}
