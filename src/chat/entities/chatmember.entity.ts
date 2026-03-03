import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Chat } from './chat.entity';
import { User } from './user.entity';

@Entity()
export class ChatMember {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Chat, (chat) => chat.members)
  @JoinColumn()
  chat: Chat;

  @ManyToOne(() => User, (user) => user.chatMembers)
  @JoinColumn()
  user: User;

  @Column({ nullable: true })
  role: string;
}
