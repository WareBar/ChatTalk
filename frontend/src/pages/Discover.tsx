import { useState } from "react";
import { Search, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import FloatingBlobs from "@/components/FloatingBlobs";
import RoomCard from "@/components/RoomCard"
import api from "@/utils/api";
import { useQueries } from "@tanstack/react-query";
import QueryWrapper from "@/components/QueryWrapper";
import { SearchX } from "lucide-react";

const Discover = () => {
  const [active, setActive] = useState({
    "label":"All",
    "id":0
  }); //zero means "All"
  const [search, setSearch] = useState("");


  const fetchCategory = async () => {
    const response = await api.get("api/category")
    console.log(response)
    return response.data
  }

  const fetchConversation = async () => {
    const url = "api/conversation"
    const params = new URLSearchParams()
    if (active.label !== "All"){
      params.set("category",(active.id).toString())
    }
    if(search){
      params.set("search",(search))
    }
    const separator = url.includes("?") ? "&" : "?"
    const response = await api.get(`${url}${separator}${params.toString()}`)
    console.log(response.data)
    return response.data
  }


  


  const results = useQueries({
    queries:[
      {
        queryKey: ['categories'],
        queryFn:fetchCategory
      },
      {
        queryKey: ['conversations', active.id, search],
        queryFn: fetchConversation,
      },
    ]
  })

  const [categoryList, conversationList] = results;





  return (
    <div className="min-h-screen relative">
      <FloatingBlobs />
      <Navbar />

      <div className="relative z-10 pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-5xl space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Discover Rooms</h1>
            <p className="text-muted-foreground">Find communities that match your interests.</p>
          </div>

          {/* Search & filters */}
          <div className="space-y-4">
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 rounded-xl h-11 bg-card/70 backdrop-blur-lg"
              />
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button
                      variant={active.label === "All" ? "default" : "outline"}
                      className={`rounded-full text-xs h-8 ${active.label === "All" ? "btn-gradient border-0" : ""}`}
                      onClick={()=>setActive({"label":"All","id":0})}
              >
                <TrendingUp className="w-3 h-3 mr-1" />All
              </Button>
              {/* do the map here */}
              <QueryWrapper
              data={categoryList}
              isLoading={categoryList.isPending}
              error={categoryList.error}
              >
                {
                  categoryList && <>
                  {
                    categoryList.data?.results.map((ctgry, idx)=>{
                      return (
                      <Button
                      key={idx}
                      size={'sm'}
                      variant={active.label === ctgry.name ? "default" : "outline"}
                      className={`rounded-full text-xs h-8 ${active.label === ctgry.name ? "btn-gradient border-0" : ""}`}
                      onClick={()=>setActive({"label":ctgry.name, "id": ctgry.id})}
                      >{ctgry.name}</Button>
                      )
                    })
                  }
                  </>
                }
              </QueryWrapper>
            </div>
          </div>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* {filtered.map((r) => (
              <RoomCard key={r.name} {...r} />
            ))} */}
            <QueryWrapper
            data={conversationList}
            isLoading={conversationList.isPending}
            error={conversationList.error}
            noResultsComponent={
              <div className="flex  items-center justify-center col-span-3">
                <div className="">
                  <p className="flex items-center gap-1 text-primary">
                    <span>
                      <SearchX
                      size={'50'} 
                      />
                    </span>
                    <span>
                      0 {search} {active.label} Rooms Found
                    </span>
                  </p>
                </div>
              </div>
            }
            >
              {
                conversationList && <>
                {
                  conversationList.data?.results.map((convo, index)=>{
                    return (
                      <RoomCard key={convo.name} {...convo} />
                    )
                  })
                }
                </>
              }
            </QueryWrapper>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Discover;
