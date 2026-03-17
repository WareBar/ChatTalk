import { useState } from "react"
import { FormDialogControlled } from "./common/form-dialog";
import { type FormEvent } from "react"
import { Button } from "./ui/button";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { Check } from "lucide-react";
import type { UserProps } from "@/types/models";
import { useConversation } from "@/hooks/useConversation";
import { toast } from "sonner";



interface RemoveMembersProps {
    open: boolean,
    onOpenChange: (arg0:boolean)=>void;
    conversationID:number;
    participants:UserProps[]
}

interface UserItemProps {
    selected: boolean;
    id: number;
    username:string;
    avatar:string;
    email:string;
    first_name:string;
    last_name:string;
    removeUserIDToList:(id:number)=>void;
}


export const RemoveMembers = ({open, onOpenChange, conversationID, participants}:RemoveMembersProps) => {
    const [usersIDToRemove, setUsersIDToRemove] = useState<number[]>([])
    const [search, setSearch] = useState("");
    const {removeParticipants, isRemovingParticipants} = useConversation()


 
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (usersIDToRemove.length < 1) return toast.error('Please select a user to add first')
        if (!conversationID) return toast.error("No conversation id provided")
        removeParticipants({
            conversationId: conversationID,
            user_ids: usersIDToRemove
        })
        onOpenChange(!open)
    }
    const handleRemovingUserToList = (userID:number) => {
        setUsersIDToRemove((prev) =>
            prev.includes(userID)
                ? prev.filter((id) => id !== userID) // remove
                : [...prev, userID] // add
        )
    }


    return (
        <>
        <FormDialogControlled
        open={open}
        onOpenChange={onOpenChange}
        title="Add members"
        description="Add new members to your conversation"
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
                title:"Discard changes",
                description:"This will leave the actions you've made"

            }
        }}
        footer={({requestSave, requestCancel})=>(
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
                variant={'default'}
                onClick={requestSave}
                >
                    {
                        isRemovingParticipants?
                        "Removing"
                        :
                        `Remove ${usersIDToRemove.length > 0? (usersIDToRemove.length):""}`
                    }
                </Button>
            </>
        )}
        >
            <div className="relative max-w-full mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 rounded-md h-11 bg-card/70"
              />
            </div>

            {/* list of users */}
            <div className="flex flex-col gap-1">
                {
                    participants.map((user) => {
                        const isSelected = usersIDToRemove.includes(user.id)
                        return (
                            <UserItem key={user.id} {...user}
                            selected={isSelected}
                            removeUserIDToList={handleRemovingUserToList} />
                        )
                    })
                }
            </div>


        </FormDialogControlled>
        </>
    )
}

const UserItem = ({selected, id, username, avatar, email, first_name, last_name, removeUserIDToList}: UserItemProps) => {
    return (
        <Button
        type="button"
        onClick={()=>removeUserIDToList(id)}
        variant={'ghost'}
        className={`
            
            flex w-full h-fit items-center justify-between
            rounded-md px-3 py-2
            transition-colors
            hover:bg-gray-500/10
            ${selected ? "bg-green-500/20" : ""}
        `}
        >

            {/* User info */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                <img
                    src={avatar || "/default-avatar.png"}
                    alt={username}
                    className="w-full h-full object-cover"
                />
                </div>

                <div className="flex flex-col text-left">
                <span className="font-medium">
                    {first_name} {last_name}
                </span>
                <span className="text-sm text-muted-foreground">
                    {email}
                </span>
                </div>
            </div>

            {/* Check indicator */}
            <div
                className={`
                flex items-center justify-center
                w-6 h-6 rounded-full
                ${selected ? "opacity-100" : "opacity-0"}
                transition-opacity
                `}
            >
                <Check size={18} />
            </div>

        </Button>
    )
}