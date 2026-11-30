
const express=require('express');
const router=express.Router();

const Post=require('../models/Post');
const ai=require('../config/gemini');
const buildSummaryPrompt = require('../config/aiPrompt');


router.post('/generate/:postId', async(req,res)=>{
    try{
        const postId=req.params.postId;
        const post=await Post.findById(postId);  //find post in mongodb

        //if post doesnt exist in mongodb
        if(!post){
            return res.status(404).json({message:'Post not found'});
        }

        //checks if post has content to summarize (ashan prevent unnecessary api calls)
        if (!post.content?.trim()) { //checks if content is empty or only whitespace
            return res.status(422).json({
                message: post.image
                    ? 'Image-only posts cannot be summarized yet'
                    : 'Post has no content to summarize'
            });
        }

        //checks if summary exists
      if (post.summary) {
          console.log('Using cached summary'); //testing caching 

         return res.status(200).json({
        summary: post.summary
    });
}

        const prompt = buildSummaryPrompt(post.title,post.content); //calls function from prompt

        //handles gemini error
        let response;

        try{
            response = await ai.models.generateContent({
                model: 'gemini-3.5-flash-lite',
                contents: prompt,
            });
        } catch(error){
            console.error('Gemini API error:', error.message);

            return res.status(502).json({
                message: 'AI service is currently unavailable'
            });
        }

        const summary = response.text?.trim(); //extracts generated text from response

        //checks if gemini actually generated a usable summary
        if(!summary || summary==='NO_SUMMARY'){
            return res.status(422).json({
                message: 'This post cannot be summarized'
            });
        }

        post.summary = summary;
        await post.save(); //save summary in mongodb

        return res.status(200).json({summary});

    }catch(error){
        res.status(500).json({message:error.message});
    }
})

module.exports=router;
