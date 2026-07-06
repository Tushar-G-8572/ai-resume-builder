import { NextRequest, NextResponse } from "next/server";
import resumeModel from "@/models/resume.model";
import { APIresponse } from "@/types/api.types";
import { verifyToken } from "@/lib/jwt";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET(req:NextRequest) {
 try{
  console.log("Get all resume cllaed");
  const userId = await getCurrentUser()

  const resumes = await resumeModel.find({user_id:userId});

  return NextResponse.json<APIresponse>({
   success:true,
   message:"all resume fetched",
   data:resumes
  },{
   status:200
  })

 }catch(error){
  return NextResponse.json<APIresponse>({
   success:false,
   message:"Failed to fetch all resumes"
  },{
   status:400
  })
 }
}