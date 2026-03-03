import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateChatTable20260303184250 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'chats',
        columns: [
          {
            name: 'id',
            type: 'integer',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          
          {
            name: 'id',
            type: 'varchar',
            isNullable: false,
            
          },
          
          {
            name: 'type',
            type: 'varchar',
            isNullable: false,
            
          },
          
          {
            name: 'name',
            type: 'varchar',
            isNullable: true,
            
          },
          
          {
            name: 'created_at',
            type: 'varchar',
            isNullable: false,
            
          },
          
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('chats');
  }
}