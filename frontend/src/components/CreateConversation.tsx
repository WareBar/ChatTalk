import { useEffect, useState } from "react";
import { FormDialogControlled } from "./common/form-dialog";
import { type FormEvent } from "react"
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import api from "@/utils/api";
import { useQuery } from "@tanstack/react-query";
import Choose from "./ui/choose";
import QueryWrapper from "./QueryWrapper";
import type { CategoryProps } from "@/types/models";
import { toast } from "sonner";
import { useConversation } from "@/hooks/useConversation";
import { useAuth } from "@/context/AuthContext";

interface CreateConversatinDialogProps {
    open: boolean;
    onOpenChange: (arg0:boolean)=>void
}

export const CreateConversationDialog = ({open, onOpenChange}:CreateConversatinDialogProps) => {
    const {user} = useAuth();
    const [conversationName, setConversationName] = useState("")
    const [description, setDescription] = useState("")
    const [selectCategory, setSelectedCategory] = useState<CategoryProps | null>()

    const {mutate: createConversation, isMutating} = useConversation(undefined, ()=>onOpenChange(false))

    const fetchCategories = async () => {
        const response = await api.get("api/category")
        console.log(response)
        return response.data
    }

    const {data, isLoading, error} = useQuery({
        queryKey:['categories'],
        queryFn: fetchCategories
    })

    
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if(!conversationName){
            return toast.error('Conversation name is required')
        }

        if(!description){
            return toast.error("Description is required")
        }

        if(!selectCategory){
            return toast.error("Please select a category")
        }

        if(!user){
            return toast.error("No User is logged in")
        }
        console.log(conversationName)
        console.log(description)
        console.log(selectCategory.id)
        console.log(user.id)
        console.log([user.id])

        createConversation({
            "name":conversationName,
            "description":description,
            "category":selectCategory.id,
            "creator":user.id,
            "participants_ids":[user.id]
        })

    }

    useEffect(()=>{
        console.log(selectCategory)
    },[selectCategory])

    return (
        <>
        <FormDialogControlled
        open={open}
        onOpenChange={onOpenChange}
        title="Create Conversation"
        description="Create new conversation to talk"
        externalIsEditing={true} //force editing
        setExternalIsEditing={()=>{}}
        onSubmit={handleSubmit}
        confirm={{
            save: {
                enabled:true,
                title:"Create conversation",
                description:"This action will create a new conversation"
            },
            cancel:{
                enabled:true,

            }
        }}
        footer={({requestSave, requestCancel}) => (
            <>
                <Button
                type="button"
                variant={'outline'}
                onClick={requestCancel}
                >
                    Cancel
                </Button>

                <Button
                type="submit"
                variant="default"
                onClick={requestSave}
                >
                    {isMutating? "Creating...":"Create"}
                </Button>
            </>
        )}
        >
            <div className="grid gap-2">
                <Label>Room name</Label>
                <Input
                placeholder="e.g. Developer Team"
                value={conversationName}
                onChange={(e)=>setConversationName(e.target.value)}
                />
            </div>

            <div className="grid gap-2">
                <Label>Description</Label>
                <Textarea
                placeholder="What's this conversation about"
                value={description}
                onChange={(e)=>setDescription(e.target.value)}
                />
            </div>

            <div className="grid gap-2">
                <Label>Category</Label>
                <QueryWrapper
                data={data}
                isLoading={isLoading}
                error={error}
                >
                    <Choose
                    onValueChange={(val)=>setSelectedCategory(val)}
                    value={selectCategory}
                    labelKey="name"
                    choices={data}
                    width="full"
                    />
                </QueryWrapper>
            </div>


        </FormDialogControlled>
        </>
    )
}



