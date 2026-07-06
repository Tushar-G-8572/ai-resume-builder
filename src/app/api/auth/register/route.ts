import { connectToDB } from "@/lib/db";
import { generateToken } from "@/lib/jwt";
import userModel from "@/models/user.model";
import { APIresponse } from "@/types/api.types";
import { RegisterBody } from "@/types/user.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest){
 try{
  await connectToDB();

  let body:RegisterBody = await req.json();
  const {name,email,password,mobile} = body;

  if(!name || !email || !password){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"All fields are required",
   },{
    status:400
   })
  };

  const user = await userModel.findOne({email});
  if(user){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"User already exists"
   },{
    status:409
   })
  };

  const newUser = await userModel.create({
   name,
   email,
   password,
   mobile
  })

  const token = generateToken({userId:newUser._id.toString()});

  const response = NextResponse.json<APIresponse>({
   success:true,
   message:"User registered Successfully",
   data:{
    user:{
     id:newUser._id,
     name:newUser.name,
     email:newUser.email
    }
   }
  },{
   status:201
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
   message:"error  while registering User",
   error:{
    error
   }
  },{
   status:500
  })
 }
}
