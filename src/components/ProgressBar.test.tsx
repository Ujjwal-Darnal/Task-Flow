import { describe,it,expect } from "vitest";
import {render,screen} from "@testing-library/react";
import ProgressBar from "./ProgressBar";

describe ("ProgressBar",()=>{
    it("renders a progress bar with the correct accessible label",()=>{

        // Render the component 
        render(
             <ProgressBar percentage={50} label="Project completion"/>
        );

        // find the progress bar
        const progressBar = screen.getByRole("progressbar",{
            name:"Project completion",
        });

        // verify that it exists
        expect(progressBar).toBeInTheDocument();
       

    });

    // test the progress percentage 

    it("displays the correct progress percentage",()=>{

        render(
            <ProgressBar percentage={65} label="Project completion"/>
        );

      const progressBar = screen.getByRole("progressbar",{
            name:"Project completion",
        });


        expect(progressBar).toHaveAttribute("aria-valuenow","65");
        expect(progressBar).toHaveAttribute("aria-valuemin","0");
        expect(progressBar).toHaveAttribute("aria-valuemax","100");
    });

    // boundary and edge case testing 
    it.each([
        [-20,0],
        [0,0],
        [100,100],
        [150,100],
        [NaN,0],
        [Infinity,0],
    ])("handles percentage %s and displays %s", (input,expected)=>{
        render(
            <ProgressBar percentage={input} label="Project completion"/>
        );

        const progressBar = screen.getByRole("progressbar",{
            name: "Project completion",
        });

        expect(progressBar).toHaveAttribute(
            "aria-valuenow",
            String(expected)
        )
    });

    // test the progres bar fill width
    it("sets the progress fill width to the supplied percentage",()=>{
        render(
            <ProgressBar percentage={75} label="Project completion"/>
        );

        const progresBar = screen.getByRole("progressbar",{
            name:"Project completion"
        });

        const progressFill = progresBar.querySelector(".progress-fill");


        expect(progressFill).toHaveStyle(
            {
                width:"75%",
            }
        )
    });
});