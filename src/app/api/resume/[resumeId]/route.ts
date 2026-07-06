import { connectToDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import resumeModel from "@/models/resume.model";
import { APIresponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req:NextRequest,{params}:{params:Promise<{resumeId:string}>}) {
 try{
  await connectToDB();
  const userId = await getCurrentUser();
  const {resumeId} = await params;
  const resume = await resumeModel.findOne({ _id: resumeId, user_id: userId });
  if (!resume) {
    return NextResponse.json<APIresponse>(
      {
        success: false,
        message: "Resume not found",
      },
      {
        status: 404,
      }
    );
  }

  return NextResponse.json<APIresponse>({
   success:true,
   message:"REsume get successfully",
   data:{
    resume
   }
  },{
   status:200
  })
  
 }catch(err){
  console.log("Error while getting Resume",err);
  return NextResponse.json<APIresponse>({
   success:false,
   message:"Something went wrong"
  },{
   status:500
  })
 }
}

export async function PATCH(req:NextRequest,{params}:{params:Promise<{resumeId:string}>}) {
 try{
  await connectToDB();
  const userId = await getCurrentUser();
  const {resumeId} = await params;
  const body = await req.json();
  const updatedResume = await resumeModel.findByIdAndUpdate({_id:resumeId,user_id:userId},{$set:body},{new:true,runValidators:true});
  if(!updatedResume){
   return NextResponse.json<APIresponse>({
    success:false,
    message:"Resume Updation failed"
   },{
    status:400
   })
  };

  return NextResponse.json<APIresponse>({
   success:true,
   message:"Resume updatedsuccessfully",
   data:{
    updatedResume
   }
  },{
   status:200
  })
  
 }catch(err){
  console.log("Error while updating Resume",err);
  return NextResponse.json<APIresponse>({
   success:false,
   message:"Something went wrong"
  },{
   status:500
  })
 }
}