import { PrismaService } from '@src/prisma/prisma.service';
import { SongsService } from '@src/songs/songs.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ArtistsService } from './artists.service';

describe('ArtistsService', () => {
  let service: ArtistsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArtistsService,
        { provide: PrismaService, useValue: {} },
        { provide: SongsService, useValue: {} },
      ],
    }).compile();

    service = module.get<ArtistsService>(ArtistsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
