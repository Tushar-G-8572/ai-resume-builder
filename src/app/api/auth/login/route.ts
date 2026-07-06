import { connectToDB } from "@/lib/db";
import { generateToken } from "@/lib/jwt";
import userModel from "@/models/user.model";
import { APIresponse } from "@/types/api.types";
import { JWTpayload } from "@/types/user.types";
import { NextRequest, NextResponse } from "next/server";
import { LoginBody } from "@/types/user.types";

export async function POST(req:NextRequest){
 try{
  await connectToDB();

  let body:LoginBody = await req.json();
  const {email,password} = body;

  if(!email || !password){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"All fields are required",
   },{
    status:400
   })
  };

  const user = await userModel.findOne({email});
  if(!user){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"Something went wrong"
   },{
    status:404
   })
  };

  const isPassword = user.comparePassword(password);

  if(!isPassword){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"Something went wrong"
   },{
    status:404
   })
  }

  const token = generateToken({userId:user._id.toString()});

  const response = NextResponse.json<APIresponse>({
   success:true,
   message:"User Login Successfully",
   data:{
    user:{
     id:user._id,
     name:user.name,
     email:user.email
    }
   }
  },{
   status:200
  });

  response.cookies.set('token',token,{
   httpOnly:true,
   sameSite:'lax',
   maxAge: 60*60*1000
  });

  return response


 }catch(error){
  console.log(error);
  return NextResponse.json<APIresponse>({
   success:false,
   message:"error  while Loging User",
   error:{
    error
   }
  },{
   status:500
  })
 }
}
