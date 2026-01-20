import { Response } from 'express'

type Client = { userId: string; res: Response }

const clients: Client[] = []

export function addClient(userId: string, res: Response) {
  clients.push({ userId, res })
}

export function removeClient(res: Response) {
  const idx = clients.findIndex(c => c.res === res)
  if (idx !== -1) clients.splice(idx, 1)
}

export function notify(userId: string, event: any) {
  const payload = `data: ${JSON.stringify(event)}\n\n`
  for (const client of clients) {
    if (client.userId === userId) {
      try {
        client.res.write(payload)
      } catch {
        // ignore broken pipe
      }
    }
  }
}


