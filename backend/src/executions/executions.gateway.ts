import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ namespace: '/executions', cors: { origin: true } })
export class ExecutionsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  handleConnection(client: Socket) {
    try {
      const token = (client.handshake.auth?.token as string) ?? '';
      this.jwtService.verify(token, {
        secret: this.config.get<string>('JWT_SECRET'),
      });
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(client: Socket, executionId: string) {
    client.join(`execution:${executionId}`);
    return { ok: true };
  }

  emitProgress(executionId: string, payload: Record<string, unknown>) {
    this.server.to(`execution:${executionId}`).emit('progress', payload);
  }
}
