import { IUser } from "@/types/user.types";
import mongoose from "mongoose";
import bcrypt from 'bcrypt'
import { Document } from "mongoose";

interface UserDocument extends Omit<IUser,'_id'>, Document{
 comparePassword(password:string):boolean
}

const userSchema = new mongoose.Schema<UserDocument>({
 name:{
  type:String,
  trim:true,
  required:true
 },
 email:{
  type:String,
  required:true,
  unique:true
 },
 password:{
  type:String,
  required:true
 },
 mobile:{
  type:String,
  minLength:[10,'min 10 no required'],
  maxLength:[10,'max 10 no required ']
 }
},{
 timestamps:true
});

userSchema.pre('save',function():void{
 if(!this.isModified('password')) return;
 this.password = bcrypt.hashSync(this.password,10);
})

userSchema.methods.comparePassword = function(password:string):boolean{
 return bcrypt.compareSync(password,this.password)
}

const userModel =
  mongoose.models.user ||
  mongoose.model("user",userSchema);


export default userModel;
