import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';

const VIDEOS = {
  phone: '/Reel-Hemant-Intro-mobile-9x16.mp4',
  wide: '/Reel-Hemant-Intro-web-16x9.mp4',
};

/**
 * "Watch intro" button and its player. The <video> element only exists while
 * the dialog is open, so the page load never touches the video files.
 */
export function IntroVideo() {
  const dialog = useRef(null);
  const [src, setSrc] = useState(null);

  // A press on the dialog itself, not its contents, is a press on the backdrop.
  useEffect(() => {
    const el = dialog.current;
    const onPress = (e) => e.target === el && el.close();
    el.addEventListener('click', onPress);
    return () => el.removeEventListener('click', onPress);
  }, []);

  const open = () => {
    setSrc(window.matchMedia('(max-width: 640px)').matches ? VIDEOS.phone : VIDEOS.wide);
    dialog.current.showModal();
    document.body.style.overflow = 'hidden';
  };
  const onClose = () => {
    setSrc(null);
    document.body.style.overflow = '';
  };
  const close = () => dialog.current.close();

  return (
    <>
      <button type="button" className="intro-play" aria-haspopup="dialog" onClick={open}>
        <span aria-hidden="true">
          <Icon name="play" size={12} />
        </span>
        Watch intro
      </button>
      <dialog ref={dialog} className="intro-dialog" aria-label="Intro video" onClose={onClose}>
        <button type="button" className="intro-close" onClick={close} aria-label="Close video">
          <Icon name="x" size={18} />
        </button>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- captions are burned into the video */}
        {src && <video src={src} controls autoPlay playsInline />}
      </dialog>
    </>
  );
}
