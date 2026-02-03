import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { LogsRepositoryInterface } from '../interfaces/logs.interface';
import { Logs, LogsCreationAttributes } from '@/database/models/logs.model';

@Injectable()
export class SequelizeLogsRepository implements LogsRepositoryInterface {
  constructor(
    @InjectModel(Logs)
    private logsModel: typeof Logs,
  ) {}

  async create(data: LogsCreationAttributes) {
    await this.logsModel.create(data);
  }
}
