import { connectToDB } from "@/lib/db";
import userModel from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import { APIresponse } from "@/types/api.types";

export async function GET(req: NextRequest) {
 try{
  await connectToDB();
  const token = req.cookies.get("token")?.value;
  if (!token) {
   return NextResponse.json({success:false,message:"Token not found", error: "Unauthorized" }, { status: 401 });
  }

  const decoded = verifyToken(token);
  const userId = typeof decoded === "object" && decoded !== null && "userId" in decoded ? decoded.userId as string : null;

  if (!userId) {
   return NextResponse.json({ success: false, message: "Invalid token payload", error: "Unauthorized" }, { status: 401 });
  }

  const user = await userModel.findById(userId);

  if (user) {
   return NextResponse.json({ success: true, message: "User profile fetched", data: user });
  }

  return NextResponse.json({ success: false, message: "User not found", error: "Not Found" }, { status: 404 });
  
 }catch(error){
   console.log(error);
   return NextResponse.json<APIresponse>({
    success:false,
    message:"error  while Getting User Profile",
    error:{
     error
    }
   },{
    status:500
   })
  }
 
}
