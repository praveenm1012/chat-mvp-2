import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Chat } from './entities/chat.entity';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';

import { ChatMember } from './entities/chatmember.entity';
import { CreateChatMemberDto } from './dto/create-chatmember.dto';
import { UpdateChatMemberDto } from './dto/update-chatmember.dto';

import { Message } from './entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(Chat)
    private readonly chatRepository: Repository<Chat>,

    @InjectRepository(ChatMember)
    private readonly chatmemberRepository: Repository<ChatMember>,

    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createChat(dto: CreateChatDto): Promise<Chat> {
    this.logger.log(`Creating chat with name: ${dto.name}`);
    try {
      const chat = this.chatRepository.create(dto);
      const saved = await this.chatRepository.save(chat);
      this.logger.log(`Chat created with id: ${saved.id}`);
      return saved;
    } catch (error) {
      this.logger.error('Failed to create chat', (error as Error).stack);
      throw error;
    }
  }

  async findAllChats(): Promise<Chat[]> {
    this.logger.log('Fetching all chats');
    try {
      return await this.chatRepository.find({ relations: ['members', 'messages'] });
    } catch (error) {
      this.logger.error('Failed to fetch chats', (error as Error).stack);
      throw error;
    }
  }

  async findOneChat(id: number): Promise<Chat> {
    this.logger.log(`Fetching chat id: ${id}`);
    try {
      const chat = await this.chatRepository.findOne({ where: { id }, relations: ['members', 'messages'] });
      if (!chat) {
        this.logger.warn(`Chat not found: id ${id}`);
        throw new NotFoundException(`Chat with id ${id} not found`);
      }
      return chat;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to fetch chat id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async updateChat(id: number, dto: UpdateChatDto): Promise<Chat> {
    this.logger.log(`Updating chat id: ${id}`);
    try {
      const chat = await this.findOneChat(id);
      Object.assign(chat, dto);
      const saved = await this.chatRepository.save(chat);
      this.logger.log(`Chat updated: id ${id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to update chat id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async removeChat(id: number): Promise<void> {
    this.logger.log(`Removing chat id: ${id}`);
    try {
      const chat = await this.findOneChat(id);
      await this.chatRepository.delete(chat.id);
      this.logger.log(`Chat removed: id ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to remove chat id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async createChatMember(chatId: number, dto: CreateChatMemberDto): Promise<ChatMember> {
    this.logger.log(`Creating chat member for chat id: ${chatId}`);
    try {
      const chat = await this.findOneChat(chatId);
      const member = this.chatmemberRepository.create({ ...dto, chat });
      const saved = await this.chatmemberRepository.save(member);
      this.logger.log(`ChatMember created: id ${saved.id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to create chat member for chat id: ${chatId}`, (error as Error).stack);
      throw error;
    }
  }

  async findAllChatMembers(chatId: number): Promise<ChatMember[]> {
    this.logger.log(`Fetching members for chat id: ${chatId}`);
    try {
      return await this.chatmemberRepository.find({ where: { chat: { id: chatId } }, relations: ['user', 'chat'] });
    } catch (error) {
      this.logger.error(`Failed to fetch members for chat id: ${chatId}`, (error as Error).stack);
      throw error;
    }
  }

  async findOneChatMember(id: number): Promise<ChatMember> {
    this.logger.log(`Fetching chat member id: ${id}`);
    try {
      const member = await this.chatmemberRepository.findOne({ where: { id }, relations: ['user', 'chat'] });
      if (!member) {
        this.logger.warn(`ChatMember not found: id ${id}`);
        throw new NotFoundException(`ChatMember with id ${id} not found`);
      }
      return member;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to fetch chat member id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async updateChatMember(id: number, dto: UpdateChatMemberDto): Promise<ChatMember> {
    this.logger.log(`Updating chat member id: ${id}`);
    try {
      const member = await this.findOneChatMember(id);
      Object.assign(member, dto);
      const saved = await this.chatmemberRepository.save(member);
      this.logger.log(`ChatMember updated: id ${id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to update chat member id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async removeChatMember(id: number): Promise<void> {
    this.logger.log(`Removing chat member id: ${id}`);
    try {
      const member = await this.findOneChatMember(id);
      await this.chatmemberRepository.delete(member.id);
      this.logger.log(`ChatMember removed: id ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to remove chat member id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async createMessage(chatId: number, dto: CreateMessageDto): Promise<Message> {
    this.logger.log(`Creating message in chat id: ${chatId}`);
    try {
      const chat = await this.findOneChat(chatId);
      const message = this.messageRepository.create({ ...dto, chat });
      const saved = await this.messageRepository.save(message);
      this.logger.log(`Message created: id ${saved.id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to create message in chat id: ${chatId}`, (error as Error).stack);
      throw error;
    }
  }

  async findAllMessages(chatId: number): Promise<Message[]> {
    this.logger.log(`Fetching messages for chat id: ${chatId}`);
    try {
      return await this.messageRepository.find({ where: { chat: { id: chatId } }, relations: ['sender', 'chat'] });
    } catch (error) {
      this.logger.error(`Failed to fetch messages for chat id: ${chatId}`, (error as Error).stack);
      throw error;
    }
  }

  async findOneMessage(id: number): Promise<Message> {
    this.logger.log(`Fetching message id: ${id}`);
    try {
      const message = await this.messageRepository.findOne({ where: { id }, relations: ['sender', 'chat'] });
      if (!message) {
        this.logger.warn(`Message not found: id ${id}`);
        throw new NotFoundException(`Message with id ${id} not found`);
      }
      return message;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to fetch message id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async updateMessage(id: number, dto: UpdateMessageDto): Promise<Message> {
    this.logger.log(`Updating message id: ${id}`);
    try {
      const message = await this.findOneMessage(id);
      Object.assign(message, dto);
      const saved = await this.messageRepository.save(message);
      this.logger.log(`Message updated: id ${id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to update message id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async removeMessage(id: number): Promise<void> {
    this.logger.log(`Removing message id: ${id}`);
    try {
      const message = await this.findOneMessage(id);
      await this.messageRepository.delete(message.id);
      this.logger.log(`Message removed: id ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to remove message id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    this.logger.log(`Creating user with email: ${dto.email}`);
    try {
      const user = this.userRepository.create(dto);
      const saved = await this.userRepository.save(user);
      this.logger.log(`User created: id ${saved.id}`);
      return saved;
    } catch (error) {
      this.logger.error('Failed to create user', (error as Error).stack);
      throw error;
    }
  }

  async findAllUsers(): Promise<User[]> {
    this.logger.log('Fetching all users');
    try {
      return await this.userRepository.find();
    } catch (error) {
      this.logger.error('Failed to fetch users', (error as Error).stack);
      throw error;
    }
  }

  async findOneUser(id: number): Promise<User> {
    this.logger.log(`Fetching user id: ${id}`);
    try {
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) {
        this.logger.warn(`User not found: id ${id}`);
        throw new NotFoundException(`User with id ${id} not found`);
      }
      return user;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to fetch user id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async updateUser(id: number, dto: UpdateUserDto): Promise<User> {
    this.logger.log(`Updating user id: ${id}`);
    try {
      const user = await this.findOneUser(id);
      Object.assign(user, dto);
      const saved = await this.userRepository.save(user);
      this.logger.log(`User updated: id ${id}`);
      return saved;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to update user id: ${id}`, (error as Error).stack);
      throw error;
    }
  }

  async removeUser(id: number): Promise<void> {
    this.logger.log(`Removing user id: ${id}`);
    try {
      const user = await this.findOneUser(id);
      await this.userRepository.delete(user.id);
      this.logger.log(`User removed: id ${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to remove user id: ${id}`, (error as Error).stack);
      throw error;
    }
  }
}
