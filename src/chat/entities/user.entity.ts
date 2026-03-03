import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ChatMember } from './chatmember.entity';
import { Message } from './message.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @OneToMany(() => ChatMember, (member) => member.user)
  chatMembers: ChatMember[];

  @OneToMany(() => Message, (message) => message.sender)
  messages: Message[];
}
