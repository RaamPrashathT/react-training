import { useState } from "react";
import { useCreateProduct } from "../hooks/products.mutations";

const Dashboard = () => {
    const [title, setTitle] = useState("");
    const [price, setPrice] = useState(0);
    const [category, setCategory] = useState("");
    const { mutate, data, isPending , isError, error } = useCreateProduct();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        mutate({
            title,
            price,
            category
        })
        

        console.log({
            title,
            price,
            category,
        });
    };

    return (
        <div style={{ padding: "2rem" }}>
            <h2>Create Product</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Title</label>
                    <br />
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <br />

                <div>
                    <label>Price</label>
                    <br />
                    <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                    />
                </div>

                <br />

                <div>
                    <label>Category</label>
                    <br />
                    <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    />
                </div>

                <br />

                <button type="submit">Create Product</button>
            </form>
        </div>
    );
};

export default Dashboard;
