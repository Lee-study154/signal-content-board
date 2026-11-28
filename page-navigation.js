/* Allan #151. Show a single return control once the page heading has scrolled away. */
(() => {
  const button = document.querySelector('.back-to-top');
  const home = document.querySelector('.workspace-home');
  const update = () => { button.hidden = scrollY < Math.max(280, innerHeight * .55); };
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  button.addEventListener('click', () => {
    home.focus({preventScroll:true});
    if (location.hash) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    window.scrollTo({top:0,behavior:'auto'});
    update();
  });
  update();
})();
