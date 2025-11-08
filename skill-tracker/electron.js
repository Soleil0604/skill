const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const isDev = process.env.NODE_ENV === 'development';

// 保持对窗口对象的全局引用，如果不这样做的话，当JavaScript对象被垃圾回收的时候，窗口就会自动地关闭
let mainWindow;

function createWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true
    },
    show: false, // 先不显示，等加载完成后再显示
    titleBarStyle: 'hiddenInset', // macOS风格标题栏
    vibrancy: 'under-window', // macOS毛玻璃效果
    backgroundColor: '#F2F2F7',
    icon: path.join(__dirname, 'icon.png')
  });

  // 加载应用文件
  if (isDev) {
    mainWindow.loadURL('http://localhost:8080');
    // 打开开发者工具
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  // 当页面加载完成时显示窗口
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // 在窗口获得焦点时，移除菜单栏（仅macOS）
    if (process.platform === 'darwin') {
      mainWindow.on('focus', () => {
        Menu.setApplicationMenu(null);
      });
    }
  });

  // 当窗口被关闭，这个事件会被触发
  mainWindow.on('closed', () => {
    // 解除对窗口对象的引用，如果你的应用支持多窗口的话，通常会把多个窗口对象储存在一个数组里面，与此同时，你应该删除相应的元素
    mainWindow = null;
  });

  // 处理窗口关闭时的确认
  mainWindow.on('close', (event) => {
    // 检查是否有活跃的计时器
    try {
      const activeSession = localStorage.getItem('skillTracker_activeSession');
      if (activeSession) {
        event.preventDefault();
        dialog.showMessageBox(mainWindow, {
          type: 'warning',
          title: '正在计时',
          message: '检测到正在进行的计时会话',
          detail: '确定要关闭应用吗？计时将会停止。',
          buttons: ['确定停止计时', '保持运行'],
          defaultId: 0,
          cancelId: 1
        }).then((result) => {
          if (result.response === 0) {
            // 用户选择停止计时，关闭应用
            mainWindow.destroy();
          }
        });
      }
    } catch (error) {
      console.error('检查活跃会话失败:', error);
    }
  });
}

// Electron 会在初始化后并准备创建浏览器窗口的时候，调用这个函数
// 部分 API 在 ready 事件触发后才能使用
app.whenReady().then(() => {
  createWindow();

  // 在 macOS 上，当单击dock图标并且没有其他窗口打开时
  // 通常在应用程序中重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// 当全部窗口关闭时退出
app.on('window-all-closed', () => {
  // 在 macOS 上，应用程序及其菜单栏通常保持活动状态
  // 直到用户明确使用 Cmd + Q 退出
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// 在此文件中，你可以包含应用程序中你所需要的主进程代码
// 你也可以将它们分别放在不同的文件中，然后import到这里

// 防止窗口创建多个实例
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // 当运行第二个实例时，会触发此事件
    // 专注于主窗口
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}