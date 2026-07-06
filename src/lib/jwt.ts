import { JWTpayload } from '@/types/user.types'
import jwt from 'jsonwebtoken'

export function generateToken(payload:JWTpayload):string{
 return jwt.sign(payload,process.env.JWT_SECRET!,{expiresIn:'1h'})
}

export function verifyToken(token:string): JWTpayload | string | jwt.JwtPayload {
 return jwt.verify(token,process.env.JWT_SECRET!)
}