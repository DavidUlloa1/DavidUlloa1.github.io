'use client'

import React, { useState } from 'react';

// import Intro from '@/components/Intro/Intro'
import Collapse from '@/components/Collapse/Collapse';
import TagLineup from '@/components/TagBackground/TagLineup';
// import ArticleList from '@/components/ArticleList/ArticleList';

// import { ModeContext } from '@/types/globals';

const Home = () => {
  // the topic lineup plays behind the welcome screen, not behind the game
  const [playing, setPlaying] = useState(true);
  // const mode = useContext(ModeContext);

  // const style = {
  //   // backgroundColor: mode == 'light' ? `var(--light-code-bg)` : `var(--dark-theme)`,
  //   color: `var(--${mode}-primary)`
  // } as React.CSSProperties;

  return (
    <div className={`flex flex-col flex-nowrap items-center w-full`}>
      {/* <Intro mode={mode} /> */}
      {!playing && <TagLineup />}
      <Collapse onActiveChange={setPlaying} />
    </div>
  )
}

export default Home;