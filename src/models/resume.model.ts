import { IResume } from "@/types/resume.types";
import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema<IResume>({
 user_id:{
  type: mongoose.Schema.Types.ObjectId,
  required: true
 },
 title:{
  type:String,
  default:""
 },
 summary:{
  type:String,
  default:""
 },
 personalInfo:{
  type:{
   fullname:String,
   email:String,
   mobile:String,
   location:String,
   github: String,
   linkedIn:String,
   portfolio:String
  },
  default:{}
 },
 workExpirence:{
  type:[
   {
    company: String,
    position: String,
    startDate: String,
    endDate: String,
    description: String
   }
  ],
  default:[]
 },
 education:{
  type:[
   {
    institute: String,
    degree: String,
    startDate: String,
    endDate: String
   }
  ],
  default:[]
 },
 project:{
  type:[
   {
    title:String,
    githubUrl:String,
    liveLink:String,
    techStack:[String],
    description: String
   }
  ],
  default:[]
 },
 skills:{
  type:[String],
  default: []
 },
 certification:{
  type:[ String],
  default:[]
 },
 atsAnalysis:{
  type:{
   atsScore:Number,
   summary:String,
   strengths:[String],
   improvements:[String],
   recommendations:[String]
  },
  default:null
 }
},{
 timestamps:true
})

const resumeModel =
  mongoose.models.resume ||
  mongoose.model("resume", resumeSchema);

export default resumeModel;