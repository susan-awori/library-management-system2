import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const demoUsers: Array<{ name: string; email: string; password: string; role: UserRole }> = [
  { name: 'Amina Patron', email: 'patron@example.com', password: 'Patron123!', role: UserRole.PATRON },
  { name: 'Brian Librarian', email: 'librarian@example.com', password: 'Librarian123!', role: UserRole.LIBRARIAN },
  { name: 'Grace Administrator', email: 'admin@example.com', password: 'Admin123!', role: UserRole.ADMIN }
];

const genres = [
  'Fiction',
  'Science',
  'History',
  'Technology',
  'Biography',
  'Children',
  'Education'
];

const books: Array<{ title: string; author: string; isbn: string; genre: string; publishedYear: number; description: string }> = [
  { title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141439518', genre: 'Fiction', publishedYear: 1813, description: 'A classic novel about family, first impressions, and social expectations.' },
  { title: 'Frankenstein', author: 'Mary Shelley', isbn: '9780141439471', genre: 'Fiction', publishedYear: 1818, description: 'A landmark story exploring ambition, responsibility, and belonging.' },
  { title: 'Jane Eyre', author: 'Charlotte Bronte', isbn: '9780141441146', genre: 'Fiction', publishedYear: 1847, description: 'A coming-of-age novel about independence and finding one’s place.' },
  { title: 'Great Expectations', author: 'Charles Dickens', isbn: '9780141439563', genre: 'Fiction', publishedYear: 1861, description: 'A young person navigates ambition, loyalty, and unexpected change.' },
  { title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', isbn: '9780140439076', genre: 'Fiction', publishedYear: 1892, description: 'A collection of mysteries solved through careful observation.' },
  { title: 'The Time Machine', author: 'H. G. Wells', isbn: '9780141439976', genre: 'Science', publishedYear: 1895, description: 'An early science-fiction journey into possible futures.' },
  { title: 'The War of the Worlds', author: 'H. G. Wells', isbn: '9780141441030', genre: 'Science', publishedYear: 1898, description: 'A science-fiction novel about an extraordinary arrival on Earth.' },
  { title: 'Twenty Thousand Leagues Under the Sea', author: 'Jules Verne', isbn: '9780140449247', genre: 'Science', publishedYear: 1870, description: 'An imaginative voyage through the mysteries of the ocean.' },
  { title: 'Around the World in Eighty Days', author: 'Jules Verne', isbn: '9780140449068', genre: 'Fiction', publishedYear: 1873, description: 'A spirited race around the world by land and sea.' },
  { title: 'The Republic', author: 'Plato', isbn: '9780140449143', genre: 'History', publishedYear: -380, description: 'A foundational philosophical dialogue about justice and society.' },
  { title: 'The Art of War', author: 'Sun Tzu', isbn: '9781590302255', genre: 'History', publishedYear: -500, description: 'An influential ancient text on strategy and decision-making.' },
  { title: 'The Prince', author: 'Niccolo Machiavelli', isbn: '9780140449150', genre: 'History', publishedYear: 1532, description: 'A historical work examining leadership and political power.' },
  { title: 'The Wealth of Nations', author: 'Adam Smith', isbn: '9780140432084', genre: 'History', publishedYear: 1776, description: 'A landmark inquiry into markets, trade, and economic life.' },
  { title: 'On the Origin of Species', author: 'Charles Darwin', isbn: '9780451529060', genre: 'Science', publishedYear: 1859, description: 'A foundational account of evolution by natural selection.' },
  { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', genre: 'Science', publishedYear: 1988, description: 'An accessible introduction to cosmology and the nature of time.' },
  { title: 'The Elements of Computing Systems', author: 'Noam Nisan and Shimon Schocken', isbn: '9780262640688', genre: 'Technology', publishedYear: 2005, description: 'A hands-on introduction to the layers beneath modern computers.' },
  { title: 'The C Programming Language', author: 'Brian Kernighan and Dennis Ritchie', isbn: '9780131103627', genre: 'Technology', publishedYear: 1988, description: 'A classic introduction to the C language and its core concepts.' },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'Technology', publishedYear: 2008, description: 'Practical guidance for making software easier to understand and maintain.' },
  { title: 'The Story of My Life', author: 'Helen Keller', isbn: '9780451531569', genre: 'Biography', publishedYear: 1903, description: 'Helen Keller reflects on learning, communication, and perseverance.' },
  { title: 'Narrative of the Life of Frederick Douglass', author: 'Frederick Douglass', isbn: '9780451529947', genre: 'Biography', publishedYear: 1845, description: 'A first-person account of enslavement and the pursuit of freedom.' },
  { title: 'Little Women', author: 'Louisa May Alcott', isbn: '9780147514011', genre: 'Children', publishedYear: 1868, description: 'Four sisters grow, learn, and support one another through change.' },
  { title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum', isbn: '9780141321028', genre: 'Children', publishedYear: 1900, description: 'A young traveler discovers courage and friendship on a strange journey.' },
  { title: 'The Secret Garden', author: 'Frances Hodgson Burnett', isbn: '9780141321066', genre: 'Children', publishedYear: 1911, description: 'A hidden garden helps a group of children find hope and renewal.' },
  { title: 'Anne of Green Gables', author: 'L. M. Montgomery', isbn: '9780553213133', genre: 'Children', publishedYear: 1908, description: 'An imaginative orphan finds a home and community on Prince Edward Island.' },
  { title: 'Pedagogy of the Oppressed', author: 'Paulo Freire', isbn: '9780826412768', genre: 'Education', publishedYear: 1968, description: 'A widely read reflection on dialogue, education, and social change.' },
  { title: 'How We Learn', author: 'Benedict Carey', isbn: '9780812984293', genre: 'Education', publishedYear: 2014, description: 'An exploration of research on memory, practice, and learning.' }
];

const spaces = [
  { name: 'Community Reading Room', capacity: 20, description: 'Quiet, accessible seating for individual reading and study.' },
  { name: 'Study Room A', capacity: 6, description: 'A small group room with a whiteboard and shared table.' },
  { name: 'Study Room B', capacity: 8, description: 'A group study space with adaptable seating.' },
  { name: 'Children’s Learning Corner', capacity: 12, description: 'A welcoming space for reading and supported learning.' }
];

async function main(): Promise<void> {
  const passwordHashes = await Promise.all(demoUsers.map((user) => bcrypt.hash(user.password, 10)));
  const users = await Promise.all(
    demoUsers.map((user, index) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: { name: user.name, email: user.email, role: user.role, passwordHash: passwordHashes[index] }
      })
    )
  );

  const genreRecords = await Promise.all(
    genres.map((name) => prisma.genre.upsert({ where: { name }, update: {}, create: { name } }))
  );
  const genreIds = new Map(genreRecords.map((genre) => [genre.name, genre.id]));
  const bookRecords = await Promise.all(
    books.map((book) =>
      prisma.book.upsert({
        where: { isbn: book.isbn },
        update: {},
        create: {
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          description: book.description,
          genreId: genreIds.get(book.genre)!,
          copiesTotal: 3,
          copiesAvailable: 3,
          publishedYear: book.publishedYear
        }
      })
    )
  );
  const spaceRecords = await Promise.all(
    spaces.map((space) => prisma.space.upsert({ where: { name: space.name }, update: {}, create: space }))
  );

  for (const book of bookRecords.slice(0, 2)) {
    const request = await prisma.borrowRequest.findFirst({
      where: { userId: users[0].id, bookId: book.id, status: 'REQUESTED' }
    });
    if (!request) {
      await prisma.borrowRequest.create({ data: { userId: users[0].id, bookId: book.id } });
    }
  }

  const bookingDate = new Date();
  bookingDate.setUTCDate(bookingDate.getUTCDate() + 1);
  bookingDate.setUTCHours(0, 0, 0, 0);
  const sampleBookings = [
    { spaceId: spaceRecords[0].id, startTime: '09:00', endTime: '10:00' },
    { spaceId: spaceRecords[0].id, startTime: '10:00', endTime: '11:00' },
    { spaceId: spaceRecords[1].id, startTime: '09:00', endTime: '10:00' }
  ];
  for (const booking of sampleBookings) {
    const existingBooking = await prisma.booking.findFirst({
      where: {
        userId: users[0].id,
        spaceId: booking.spaceId,
        date: bookingDate,
        startTime: booking.startTime
      }
    });
    if (!existingBooking) {
      await prisma.booking.create({ data: { userId: users[0].id, date: bookingDate, ...booking } });
    }
  }

  console.log(`Seeded ${genres.length} genres, ${books.length} books, ${spaces.length} spaces and ${users.length} demo users.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
