import { useState } from "react";
import { useListCategories, useListMenuItems } from "@workspace/api-client-react";
import { SEO } from "@/components/SEO";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/lib/cart-context";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MenuPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [filterVeg, setFilterVeg] = useState<boolean | undefined>(undefined);
  
  const { data: categories, isLoading: loadingCategories } = useListCategories();
  const { data: menuItems, isLoading: loadingItems } = useListMenuItems({
    search: search.length > 2 ? search : undefined,
    category: activeCategory !== "all" ? activeCategory : undefined,
    veg: filterVeg,
  });

  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (item: any) => {
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl
    });
    toast({
      title: "Added to Cart",
      description: `${item.name} added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-24">
      <SEO title="Our Menu" />
      
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif text-4xl md:text-5xl lg:text-6xl text-primary font-bold mb-4"
          >
            Culinary Offerings
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            Explore our diverse menu of authentic South Indian delicacies, 
            prepared with the finest ingredients and traditional recipes.
          </motion.p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-12 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              placeholder="Search dishes..." 
              className="pl-10 bg-card border-border h-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <Button 
              variant={filterVeg === undefined ? "default" : "outline"} 
              onClick={() => setFilterVeg(undefined)}
              className="flex-1 md:flex-none uppercase tracking-wider text-xs"
            >
              All
            </Button>
            <Button 
              variant={filterVeg === true ? "default" : "outline"} 
              onClick={() => setFilterVeg(true)}
              className="flex-1 md:flex-none uppercase tracking-wider text-xs text-green-500 border-green-500 hover:bg-green-500 hover:text-black"
            >
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2" />
              Veg
            </Button>
            <Button 
              variant={filterVeg === false ? "default" : "outline"} 
              onClick={() => setFilterVeg(false)}
              className="flex-1 md:flex-none uppercase tracking-wider text-xs text-red-500 border-red-500 hover:bg-red-500 hover:text-black"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 mr-2" />
              Non-Veg
            </Button>
          </div>
        </div>

        <Tabs defaultValue="all" value={activeCategory} onValueChange={setActiveCategory} className="w-full mb-12">
          <TabsList className="w-full h-auto flex flex-wrap justify-start gap-2 bg-transparent">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-primary data-[state=active]:text-black rounded-none uppercase tracking-widest text-xs py-3 px-6 border border-border"
            >
              All
            </TabsTrigger>
            {categories?.map((cat) => (
              <TabsTrigger 
                key={cat.id} 
                value={cat.slug}
                className="data-[state=active]:bg-primary data-[state=active]:text-black rounded-none uppercase tracking-widest text-xs py-3 px-6 border border-border"
              >
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {loadingItems ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="bg-card border-border rounded-none overflow-hidden">
                <Skeleton className="w-full aspect-[4/3]" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6 mb-6" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {menuItems?.length === 0 ? (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                <Info className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No dishes found matching your criteria.</p>
              </div>
            ) : (
              menuItems?.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="bg-card border-border rounded-none overflow-hidden h-full flex flex-col group relative">
                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                      {item.isBestseller && (
                        <Badge className="bg-primary text-black rounded-sm uppercase tracking-widest text-[10px] font-bold">
                          Bestseller
                        </Badge>
                      )}
                      {item.isTodaySpecial && (
                        <Badge className="bg-white text-black rounded-sm uppercase tracking-widest text-[10px] font-bold">
                          Special
                        </Badge>
                      )}
                    </div>
                    <div className="absolute top-4 right-4 z-10">
                      <div className={`w-5 h-5 border-2 flex items-center justify-center bg-white ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                        <div className={`w-2.5 h-2.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                      </div>
                    </div>
                    
                    <div className="aspect-[4/3] overflow-hidden">
                      <img 
                        src={item.imageUrl || "/placeholder-dish.png"} 
                        alt={item.name} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    
                    <CardContent className="p-6 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-serif text-2xl font-semibold text-foreground">{item.name}</h3>
                      </div>
                      <p className="text-muted-foreground text-sm mb-6 flex-1 line-clamp-3">
                        {item.description}
                      </p>
                      
                      <div className="flex items-center justify-between mt-auto">
                        <span className="font-serif text-2xl text-primary">₹{item.price}</span>
                        <Button 
                          onClick={() => handleAddToCart(item)}
                          variant="outline" 
                          className="uppercase tracking-widest text-xs rounded-none border-primary text-primary hover:bg-primary hover:text-black"
                        >
                          Add to Cart
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
