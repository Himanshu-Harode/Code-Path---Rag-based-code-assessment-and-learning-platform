import type { IUser } from '../models/Users.ts'


// Extend Express Request interface to include mongoUser property
declare global {
  namespace Express {
    interface Request {
      mongoUser?: IUser
      file?: Express.Multer.File
    }
  }
}
export {}
