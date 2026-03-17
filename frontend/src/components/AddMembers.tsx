import { useEffect, useState } from "react"
import { FormDialogControlled } from "./common/form-dialog";
import { type FormEvent } from "react"
import { Button } from "./ui/button";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { useInfiniteQuery } from "@tanstack/react-query";
import api from "@/utils/api";
import QueryWrapper from "./QueryWrapper";
import { Check } from "lucide-react";
import type { UserProps } from "@/types/models";
import { useConversation } from "@/hooks/useConversation";
import { toast } from "sonner";



interface AddMembersProps {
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
    addUserIDToList:(id:number)=>void;
}


export const AddMembers = ({open, onOpenChange, conversationID, participants}:AddMembersProps) => {
    const [usersIDToAdd, setUsersIDToAdd] = useState<number[]>([])
    const [search, setSearch] = useState("");
    const [filteredUsers, setFilteredUsers] = useState<UserProps[]>([])//this will filter the user and remove the already participant
    const {addParticipants, isAddingParticipants} = useConversation()



    const fetchUsers = async (searchKeyword:string, page:number) => {
        const baseUrl = "user"
        const params = new URLSearchParams()
        if(search.length > 1) params.set("search", searchKeyword)
        params.set("page",page.toString())
        const separator = baseUrl.includes("?") ? "&" : "?"
        const response = await api.get(`${baseUrl}${separator}${params.toString()}`)
        return response.data
    }


    const {
        data, isLoading, error,
        fetchNextPage, hasNextPage, isFetchingNextPage
    } = useInfiniteQuery({
        queryKey:['users',search],
        queryFn: ({pageParam = 1}) => 
            fetchUsers(search, pageParam),

        initialPageParam: 1,

        getNextPageParam: (lastPage) => {
        if (!lastPage.next) return undefined;

        // Extract page number from DRF next URL
        const url = new URL(lastPage.next);
        return Number(url.searchParams.get("page"));
        },

        enabled: !!conversationID
    }) 
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (usersIDToAdd.length < 1) return toast.error('Please select a user to add first')
        if (!conversationID) return toast.error("No conversation id provided")
        addParticipants({
            conversationId: conversationID,
            user_ids: usersIDToAdd
        })
        onOpenChange(!open)
    }
    const handleAddingUserToList = (userID:number) => {
        setUsersIDToAdd((prev) =>
            prev.includes(userID)
                ? prev.filter((id) => id !== userID) // remove
                : [...prev, userID] // add
        )
    }

    // filter out the users that is already participant 
    // to avoid readding them
    useEffect(()=>{
        if(!data) return;

        const usersList = data?.pages.flatMap((page) => page.results)
        const filteredList = usersList.filter(
            u => !participants.some(p => p.id === u.id)
        )
        setFilteredUsers(filteredList)
    },[data, participants])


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
                        isAddingParticipants?
                        "Adding"
                        :
                        `Add ${usersIDToAdd.length > 0? (usersIDToAdd.length):""}`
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

            <QueryWrapper
            data={data}
            isLoading={isLoading}
            error={error}
            >
                {/* list of users */}
                <div className="flex flex-col gap-1">
                    {
                        filteredUsers.map((user) => {
                            const isSelected = usersIDToAdd.includes(user.id)
                            return (
                                <UserItem key={user.id} {...user}
                                selected={isSelected}
                                addUserIDToList={handleAddingUserToList} />
                            )
                        })
                    }
                </div>
            </QueryWrapper>

        </FormDialogControlled>
        </>
    )
}

const UserItem = ({selected, id, username, avatar, email, first_name, last_name, addUserIDToList}: UserItemProps) => {
    return (
        <Button
        type="button"
        onClick={()=>addUserIDToList(id)}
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
        // <div 
        // onClick={()=>addUserIDToList(id)}
        // className={`
        // ${selected? "bg-green-500/20":""}
        
        // hover:bg-gray-500/10
        // flex items-center justify-between rounded-md
        // px-2
        // `}>

        //     {/* user profile */}
        //     <div className="flex items-center">
        //         <div className="w-10 h-10 rounded-full overflow-hidden">
        //             <img src={avatar} alt={username}
        //             className="w-full h-full object-cover"
        //             />
        //         </div>

        //         <p className="flex flex-col">
        //             <span>{first_name} {last_name}</span>
        //             <span
        //             className="text-sm text-muted-foreground"
        //             >{email}</span>
        //         </p>
        //     </div>

        //     {/* check indicator */}
        //     <div className={`${selected? "visible":"invisible"} w-15 h-15 rounded-full overflow-hidden`}>
        //         <Check/>
        //     </div>

        // </div>
    )
}