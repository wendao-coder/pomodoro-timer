const DEFAULT_NOTIFICATION_TITLE = '番茄钟'
const DEFAULT_NOTIFICATION_BODY = '时间到了，该休息了！'

export async function requestNotificationPermission(): Promise<void> {
  if (typeof window === 'undefined') return
  if (!('Notification' in window)) return

  try {
    if (Notification.permission === 'granted' || Notification.permission === 'denied') return
    await Notification.requestPermission()
  } catch {
    // Ignore notification errors (browser policies, etc.)
  }
}

export async function sendPomodoroNotification(title = DEFAULT_NOTIFICATION_TITLE, body = DEFAULT_NOTIFICATION_BODY): Promise<void> {
  if (typeof window === 'undefined') return
  if (!('Notification' in window)) return

  try {
    const permission = Notification.permission
    if (permission === 'granted') {
      new Notification(title, { body })
      return
    }

    if (permission !== 'denied') {
      const nextPermission = await Notification.requestPermission()
      if (nextPermission === 'granted') {
        new Notification(title, { body })
      }
    }
  } catch {
    // Ignore notification errors (browser policies, etc.)
  }
}

