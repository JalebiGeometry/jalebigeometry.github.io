const icons = {
  mail: <path d="M3 5H21V19H3ZM3.5 6L12 13L20.5 6" />,
  menu: <path d="M4 6.5H20M4 12H20M4 17.5H20" />,
  settings: <><path d="M10.2 5.0L10.5 2.3L13.5 2.3L13.8 5.0L15.7 5.8L17.8 4.1L19.9 6.2L18.2 8.3L19.0 10.2L21.7 10.5L21.7 13.5L19.0 13.8L18.2 15.7L19.9 17.8L17.8 19.9L15.7 18.2L13.8 19.0L13.5 21.7L10.5 21.7L10.2 19.0L8.3 18.2L6.2 19.9L4.1 17.8L5.8 15.7L5.0 13.8L2.3 13.5L2.3 10.5L5.0 10.2L5.8 8.3L4.1 6.2L6.2 4.1L8.3 5.8Z" /><circle cx="12" cy="12" r="3" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none" /></>,
  video: <path d="M12 3V15M7 10.5L12 15.5L17 10.5M4 20.5H20" />,
  link: <path d="M10 14A4.5 4.5 0 0 0 16.4 14L19.7 10.7A4.5 4.5 0 0 0 13.3 4.3L12 5.6M14 10A4.5 4.5 0 0 0 7.6 10L4.3 13.3A4.5 4.5 0 0 0 10.7 19.7L12 18.4" />,
  play: <path d="M8 5L19 12L8 19Z" fill="currentColor" />,
  pause: <path d="M8.5 6V18M15.5 6V18" strokeWidth="4" />,
  mixer: <><path d="M6 3V9M6 14V21M12 3V13M12 18V21M18 3V6M18 11V21" /><circle cx="6" cy="11.5" r="2.5" /><circle cx="12" cy="15.5" r="2.5" /><circle cx="18" cy="8.5" r="2.5" /></>,
  volume: <path d="M3.5 9.5V14.5H7.5L12.5 19V5L7.5 9.5ZM16 8.5A5 5 0 0 1 16 15.5M18.8 5.8A9 9 0 0 1 18.8 18.2" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11V16.5M12 7.5V7.6" /></>,
  locked: <path d="M5 11H19V20.5H5ZM8 11V7.5A4 4 0 0 1 16 7.5V11" />,
  unlocked: <path d="M5 11H19V20.5H5ZM8 11V7A4 4 0 0 1 15.6 5.3" />,
  done: <path d="M4 12.5L10 18.5L20 6.5" />,
};

export const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {icons[name]}
  </svg>
);
