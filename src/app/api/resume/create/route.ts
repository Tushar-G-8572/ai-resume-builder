import { connectToDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import resumeModel from "@/models/resume.model";
import { APIresponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest) {
 try{
  console.log("Create Resume called in API");
  await connectToDB();
  const userId = await getCurrentUser();
  const newResume = await resumeModel.create({
   user_id: userId,
   title:"",
   summary:"",
   personalInfo:{},
   workExpirence:[],
   project:[],
   education:[],
   certification:[],
   skills:[]
  });
  return NextResponse.json<APIresponse>({
   success:true,
   message:"Resume created Successfully",
   data: newResume
  },{
   status:201
  })
 }catch(error){
  console.log(error);
  return NextResponse.json<APIresponse>({
   success:false,
   message:"Error while creating Resume"
  },{
   status:500
  })
 }
}