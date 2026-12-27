import Navbar from './components/Navbar.jsx';
import LessonPanel from './components/LessonPanel.jsx';
import WorkspacePanel from './components/WorkspacePanel.jsx';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink md:h-screen md:overflow-hidden">
      <Navbar />

      <main className="flex flex-1 flex-col md:min-h-0 md:flex-row">
        <LessonPanel />
        <WorkspacePanel />
      </main>
    </div>
  );
}
