import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';

import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';

import { CreateChatMemberDto } from './dto/create-chatmember.dto';
import { UpdateChatMemberDto } from './dto/update-chatmember.dto';

import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('chats')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new chat' })
  @ApiResponse({ status: 201, description: 'Chat created successfully' })
  async createChat(@Body() dto: CreateChatDto) {
    return this.chatService.createChat(dto);
  }

  @Get('chats')
  @ApiOperation({ summary: 'List all chats' })
  @ApiResponse({ status: 200, description: 'List of chats' })
  async findAllChats() {
    return this.chatService.findAllChats();
  }

  @Get('chats/:id')
  @ApiOperation({ summary: 'Get a single chat by ID' })
  @ApiResponse({ status: 200, description: 'Chat found' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async findOneChat(@Param('id', ParseIntPipe) id: number) {
    return this.chatService.findOneChat(id);
  }

  @Put('chats/:id')
  @ApiOperation({ summary: 'Update a chat' })
  @ApiResponse({ status: 200, description: 'Chat updated' })
  async updateChat(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateChatDto) {
    return this.chatService.updateChat(id, dto);
  }

  @Delete('chats/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a chat' })
  @ApiResponse({ status: 204, description: 'Chat deleted' })
  async removeChat(@Param('id', ParseIntPipe) id: number) {
    return this.chatService.removeChat(id);
  }

  @Get('chats/:id/messages')
  @ApiOperation({ summary: 'Get messages for a chat' })
  @ApiResponse({ status: 200, description: 'List of messages' })
  async findAllMessages(@Param('id', ParseIntPipe) id: number) {
    return this.chatService.findAllMessages(id);
  }

  @Post('chats/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a message in a chat' })
  @ApiResponse({ status: 201, description: 'Message created' })
  async createMessage(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateMessageDto) {
    return this.chatService.createMessage(id, dto);
  }
}
