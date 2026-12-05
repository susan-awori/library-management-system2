import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const databaseE2e = process.env.TEST_DATABASE_URL ? describe : describe.skip;
const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const patronPassword = 'PatronTest123!';
const librarianPassword = 'LibrarianTest123!';

databaseE2e('Library HTTP e2e', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;
  let patronId: string;
  let otherPatronId: string;
  let genreId: string;
  let bookId: string;
  let spaceId: string;
  let bookingDate: Date;
  const patronEmail = `e2e-patron-${runId}@example.test`;
  const otherPatronEmail = `e2e-other-${runId}@example.test`;
  const librarianEmail = `e2e-librarian-${runId}@example.test`;
  const genreName = `E2E Genre ${runId}`;
  const spaceName = `E2E Study Space ${runId}`;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);

    const [patronHash, librarianHash] = await Promise.all([
      bcrypt.hash(patronPassword, 4),
      bcrypt.hash(librarianPassword, 4)
    ]);
    const [patron, otherPatron, librarian] = await Promise.all([
      prisma.user.create({
        data: { name: 'E2E Patron', email: patronEmail, passwordHash: patronHash, role: UserRole.PATRON }
      }),
      prisma.user.create({
        data: { name: 'E2E Other Patron', email: otherPatronEmail, passwordHash: patronHash, role: UserRole.PATRON }
      }),
      prisma.user.create({
        data: { name: 'E2E Librarian', email: librarianEmail, passwordHash: librarianHash, role: UserRole.LIBRARIAN }
      })
    ]);
    patronId = patron.id;
    otherPatronId = otherPatron.id;

    const [genre, space] = await Promise.all([
      prisma.genre.create({ data: { name: genreName } }),
      prisma.space.create({
        data: { name: spaceName, capacity: 4, description: 'Temporary e2e space fixture' }
      })
    ]);
    genreId = genre.id;
    spaceId = space.id;
    const book = await prisma.book.create({
      data: {
        title: `E2E Book ${runId}`,
        author: 'Test Author',
        isbn: `E2E-${runId}`,
        description: 'Temporary e2e book fixture',
        genreId,
        copiesTotal: 1,
        copiesAvailable: 1
      }
    });
    bookId = book.id;
    await prisma.borrowRequest.create({ data: { userId: otherPatronId, bookId } });

    bookingDate = new Date();
    bookingDate.setUTCDate(bookingDate.getUTCDate() + 3);
    bookingDate.setUTCHours(0, 0, 0, 0);
    await prisma.booking.create({
      data: {
        userId: otherPatronId,
        spaceId,
        date: bookingDate,
        startTime: '09:00',
        endTime: '10:00'
      }
    });

    const signIn = async (email: string, password: string): Promise<string> => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email, password })
        .expect(200);
      return response.body.accessToken;
    };
    [patronToken, librarianToken] = await Promise.all([
      signIn(patronEmail, patronPassword),
      signIn(librarianEmail, librarianPassword)
    ]);
  });

  afterAll(async () => {
    if (prisma) {
      if (bookId) {
        await prisma.waitlistEntry.deleteMany({ where: { bookId } });
        await prisma.readingListItem.deleteMany({ where: { bookId } });
        await prisma.borrowRequest.deleteMany({ where: { bookId } });
        await prisma.book.deleteMany({ where: { id: bookId } });
      }
      if (spaceId) await prisma.booking.deleteMany({ where: { spaceId } });
      if (spaceId) await prisma.space.deleteMany({ where: { id: spaceId } });
      if (genreId) await prisma.genre.deleteMany({ where: { id: genreId } });
      const fixtureUserIds = [patronId, otherPatronId].filter((id): id is string => Boolean(id));
      if (fixtureUserIds.length) {
        await prisma.user.deleteMany({ where: { id: { in: fixtureUserIds } } });
      }
      await prisma.user.deleteMany({ where: { email: librarianEmail } });
      await prisma.user.deleteMany({ where: { email: `e2e-register-${runId}@example.test` } });
    }
    if (app) await app.close();
  });

  it('registers a patron without exposing a password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Registered Reader', email: `e2e-register-${runId}@example.test`, password: 'ReaderTest123!' })
      .expect(201);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user.role).toBe(UserRole.PATRON);
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it('logs in with valid credentials and rejects invalid credentials', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: patronEmail, password: patronPassword })
      .expect(200);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: patronEmail, password: 'WrongPassword123!' })
      .expect(401);
  });

  it('rejects /auth/me without a bearer token', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('restricts book creation to librarian and admin roles', async () => {
    const book = {
      title: 'Role Check Book',
      author: 'Test Author',
      isbn: `ROLE-${runId}`,
      description: 'A role guard fixture',
      genreId,
      copiesTotal: 1
    };

    await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${patronToken}`)
      .send(book)
      .expect(403);

    const response = await request(app.getHttpServer())
      .post('/books')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send(book)
      .expect(201);

    await prisma.book.delete({ where: { id: response.body.id } });
  });

  it('rejects invalid DTOs through the HTTP validation pipe', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' })
      .expect(400);
  });

  it('returns a conflict when an overlapping booking is submitted', async () => {
    const date = bookingDate.toISOString().slice(0, 10);
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ spaceId, date, startTime: '09:30', endTime: '10:30' })
      .expect(409);
  });

  it('limits patron borrow history to the signed-in patron', async () => {
    const response = await request(app.getHttpServer())
      .get('/borrow-requests/mine')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(200);

    expect(response.body).toEqual([]);
    expect(response.body).not.toContainEqual(expect.objectContaining({ userId: otherPatronId }));
  });
});
