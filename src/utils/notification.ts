export async function sendPomodoroNotification(title: string, body: string): Promise<void> {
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

