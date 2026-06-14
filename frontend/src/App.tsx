import { WeekView } from './components/WeekView'
import { MiniWidget } from './components/MiniWidget'

function App() {
  // 检查是否是迷你模式
  const urlParams = new URLSearchParams(window.location.search);
  const isMiniMode = urlParams.get('mode') === 'mini';

  const handleOpenFull = () => {
    // 通知 Electron 打开完整窗口
    if (window.electronAPI?.openFullWindow) {
      window.electronAPI.openFullWindow();
    } else {
      // 网页模式：打开新窗口
      window.open(window.location.origin, '_blank');
    }
  };

  if (isMiniMode) {
    return <MiniWidget onOpenFull={handleOpenFull} />;
  }

  return <WeekView />;
}

export default App
