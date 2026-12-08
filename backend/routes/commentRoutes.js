const express = require('express');
const router=express.Router();

const Post = require('../models/Post');
const Comment=require('../models/Comments');


//Create comment endpoint
router.post('/posts/:postId/comments', async (req, res) => {
    try {
        const postId=req.params.postId;
        const authorId = req.user.id; //get it from authenticated user
        const { content, parentCommentId } = req.body;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
         //validate content 
        if (!content || !content.trim()) {
          return res.status(400).json({
          message: 'Comment content is required'
            });
            }
        // Validate parent comment IF PROVIDED
        if (parentCommentId) {
            const parent = await Comment.findById(parentCommentId);

        if (!parent) {
        return res.status(404).json({
            message: 'Parent comment not found'
        });
          }

        if (parent.postId.toString() !== postId) {
             return res.status(400).json({
            message: 'Parent comment belongs to another post'
        });
    }
             }

        const comment = await Comment.create({ content,  authorId, postId,parentCommentId });
        return res.status(201).json(comment);
    
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

//Edit comment endpoint
router.put('/posts/:postId/comments/:commentId',async(req,res)=>{
    try{
        const{postId,commentId}=req.params;
        const authorId=req.user.id;
        const {content}=req.body;
        //Validate content
        if(!content || !content.trim()){
            return res.status(400).json({message:'Comment content is required'});
        }

        // Find comment in MONGODB
        const comment = await Comment.findOne({ _id: commentId,postId: postId,authorId: authorId });
        //Findone is Mongoose function that lets us search MongoDB using any combination of conditions

        if (!comment) {
            return res.status(404).json({
                message: 'Comment not found or unauthorized'
            });
        }
        
          //Edit comment
          comment.content=content.trim();
          await comment.save();
          return res.status(200).json({message:'Comment updated successfully',comment});
        
        }catch(error){
        res.status(500).json({message:error.message});
    }
})
module.exports = router;