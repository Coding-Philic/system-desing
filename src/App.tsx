import { useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { NotFoundPage } from './components/common/NotFoundPage';
import { LandingPage } from './components/home/LandingPage';
import { AppShell } from './components/layout/AppShell';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
import { SystemStudioPage } from './components/studio/SystemStudioPage';

export function App() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route
          path="/"
          element={<AppShell searchOpen={searchOpen} setSearchOpen={setSearchOpen} />}
        >
          <Route index element={<LandingPage />} />
          <Route path="studio" element={<SystemStudioPage />} />
          <Route
            path=":lessonSlug"
            element={<LessonWorkspace onOpenSearch={() => setSearchOpen(true)} />}
          />
          <Route
            path=":lessonSlug/:stepParam"
            element={<LessonWorkspace onOpenSearch={() => setSearchOpen(true)} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
