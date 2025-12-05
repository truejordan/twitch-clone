import { PrismaClient } from '@prisma/client/edge'

declare global {
  var prisma: PrismaClient | undefined;
}

// export const db = globalThis.prisma || new PrismaClient();

// if (process.env.NODE_ENV !== "production") globalThis.prisma = db;

// Sample mock data
const mockUsers = [
  {
    id: "user-1",
    username: "pro_gamer",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=pro_gamer",
    externalUserId: "ext-1",
    bio: "Professional gamer streaming daily!",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "user-2",
    username: "tech_streamer",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=tech_streamer",
    externalUserId: "ext-2",
    bio: "Tech reviews and coding tutorials",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "user-3",
    username: "music_lover",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=music_lover",
    externalUserId: "ext-3",
    bio: "Live music performances",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "user-4",
    username: "art_creator",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=art_creator",
    externalUserId: "ext-4",
    bio: "Digital art and design streams",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "user-5",
    username: "fitness_coach",
    imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=fitness_coach",
    externalUserId: "ext-5",
    bio: "Workout sessions and fitness tips",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockStreams = [
  {
    id: "stream-1",
    name: "Epic Gaming Session - Come Watch!",
    thumbnailUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400",
    isLive: true,
    userId: "user-1",
    user: mockUsers[0],
  },
  {
    id: "stream-2",
    name: "React Tutorial: Building a Twitch Clone",
    thumbnailUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400",
    isLive: true,
    userId: "user-2",
    user: mockUsers[1],
  },
  {
    id: "stream-3",
    name: "Acoustic Guitar Performance",
    thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400",
    isLive: false,
    userId: "user-3",
    user: mockUsers[2],
  },
  {
    id: "stream-4",
    name: "Digital Art Creation Process",
    thumbnailUrl: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400",
    isLive: true,
    userId: "user-4",
    user: mockUsers[3],
  },
  {
    id: "stream-5",
    name: "Morning Workout Routine",
    thumbnailUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400",
    isLive: false,
    userId: "user-5",
    user: mockUsers[4],
  },
];

// Create mock database for preview mode
const createMockDb = () => ({
  user: {
    findUnique: async (args: any) => {
      if (args.where.username) {
        return mockUsers.find(u => u.username === args.where.username) || null;
      }
      if (args.where.id) {
        return mockUsers.find(u => u.id === args.where.id) || null;
      }
      if (args.where.externalUserId) {
        return mockUsers.find(u => u.externalUserId === args.where.externalUserId) || null;
      }
      return null;
    },
    findMany: async (args?: any) => {
      let users = [...mockUsers];
      
      // Handle where clauses if provided
      if (args?.where) {
        // Filter out current user if NOT id specified
        if (args.where.NOT?.id) {
          users = users.filter(u => u.id !== args.where.NOT.id);
        }
        // Filter out followed users
        if (args.where.NOT?.followedBy) {
          // For demo, just return all users
        }
        // Filter out blocked users
        if (args.where.NOT?.blocking) {
          // For demo, just return all users
        }
      }
      
      // Handle include for stream
      if (args?.include?.stream) {
        return users.map(user => ({
          ...user,
          stream: mockStreams.find(s => s.userId === user.id) 
            ? { isLive: mockStreams.find(s => s.userId === user.id)!.isLive }
            : null,
        }));
      }
      
      return users;
    },
    findFirst: async () => mockUsers[0] || null,
    create: async (args: any) => ({ id: 'mock', ...args.data }),
    update: async (args: any) => ({ id: args.where?.id || 'mock', ...args.data }),
    delete: async () => ({ id: 'mock' }),
  },
  stream: {
    findUnique: async (args: any) => {
      if (args.where.id) {
        return mockStreams.find(s => s.id === args.where.id) || null;
      }
      if (args.where.userId) {
        return mockStreams.find(s => s.userId === args.where.userId) || null;
      }
      if (args.where.ingressId) {
        return null;
      }
      return null;
    },
    findMany: async (args?: any) => {
      let streams = [...mockStreams];
      
      // Handle where clauses
      if (args?.where) {
        // Filter blocked users' streams
        if (args.where.user?.NOT?.blocking) {
          // For demo, return all streams
        }
        
        // Handle OR queries (for search)
        if (args.where.OR) {
          const term = args.where.OR[0]?.name?.contains || args.where.OR[0]?.user?.username?.contains || '';
          if (term) {
            streams = streams.filter(s => 
              s.name.toLowerCase().includes(term.toLowerCase()) ||
              s.user.username.toLowerCase().includes(term.toLowerCase())
            );
          }
        }
      }
      
      // Handle select
      if (args?.select) {
        return streams.map(stream => {
          const result: any = {};
          if (args.select.id) result.id = stream.id;
          if (args.select.name) result.name = stream.name;
          if (args.select.thumbnailUrl) result.thumbnailUrl = stream.thumbnailUrl;
          if (args.select.isLive) result.isLive = stream.isLive;
          if (args.select.user) result.user = stream.user;
          if (args.select.updatedAt) result.updatedAt = new Date();
          return result;
        });
      }
      
      return streams;
    },
    findFirst: async () => mockStreams[0] || null,
    create: async (args: any) => ({ id: 'mock', ...args.data }),
    update: async (args: any) => ({ id: args.where?.id || 'mock', ...args.data }),
    delete: async () => ({ id: 'mock' }),
  },
  follow: {
    findUnique: async () => null,
    findMany: async () => [],
    findFirst: async () => null,
    create: async (args: any) => ({ id: 'mock', ...args.data }),
    delete: async () => ({ id: 'mock' }),
  },
  block: {
    findUnique: async () => null,
    findMany: async () => [],
    findFirst: async () => null,
    create: async (args: any) => ({ id: 'mock', ...args.data }),
    delete: async () => ({ id: 'mock' }),
  },
});

// Check if we have a valid database URL
const hasValidDatabase = process.env.DATABASE_URL && 
  (
    // process.env.DATABASE_URL.startsWith('mysql://') || 
   process.env.DATABASE_URL.startsWith('postgresql://') ||
   process.env.DATABASE_URL.startsWith('sqlite://') ||
   process.env.DATABASE_URL.startsWith('file:'));

// Use mock if no valid database URL, otherwise use Prisma
let dbInstance: any;

if (!hasValidDatabase) {
  // Use mock database for preview
  dbInstance = createMockDb();
} else {
  // Use real Prisma client
  dbInstance = globalThis.prisma || new PrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = dbInstance;
  }
}

export const db = dbInstance;