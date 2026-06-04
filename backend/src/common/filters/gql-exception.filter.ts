import { Catch, ArgumentsHost, Logger } from '@nestjs/common';
import { GqlArgumentsHost } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

@Catch()
export class GraphQLExceptionFilter {
  private readonly logger = new Logger(GraphQLExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    GqlArgumentsHost.create(host);

    if (exception instanceof GraphQLError) {
      return exception;
    }

    const message =
      exception instanceof Error ? exception.message : '알 수 없는 오류';

    this.logger.error(`[GQL Exception] ${message}`, exception instanceof Error ? exception.stack : '');

    return new GraphQLError(message, {
      extensions: {
        code: 'INTERNAL_SERVER_ERROR',
        timestamp: new Date().toISOString(),
      },
    });
  }
}
