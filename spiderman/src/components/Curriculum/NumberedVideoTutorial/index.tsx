import { Component, h } from "preact";

import "../index.css";
import { Tags } from "../Tags";
import { PlayCB } from "../types";
import { VideoBlock } from "../VideoBlock";

interface NumberVideoTutorialProps
{
    on_play: PlayCB,
    mod: any,
    times_viewed: number
}

export class NumberedVideoTutorial extends Component<NumberVideoTutorialProps, any>
{

    constructor(props)
    {
        super(props);
        this.state = {
            times_viewed: this.props.times_viewed
        };
    }

    componentDidMount()
    {
    }

    getUsage()
    {
        let tags: any[] = [];
        tags.push({
            style: "tag-duration",
            label: this.props.mod.mod_duration,
            icon: "duration.png"
        });

        if (this.state.times_viewed == 0) {
            tags.push({
                style: "tag-todo",
                label: "To Do",
                icon: "todo.svg"
            })

        }
        else {
            tags.push({
                style: "tag-done",
                label: "Completed",
                icon: "completed.svg"
            })
        }

        return tags;
    }

    openLink()
    {
        this.setState(
            { times_viewed: this.state.times_viewed + 1 }
        );

        this.props.on_play(this.props.mod.mod_key, this.props.mod.mod_link, this.props.mod.mod_name);
    }

    render()
    {
        return (
            <div className="tutorial-block" onClick={() => { this.openLink(); }}>
                <h2 className="tools-heading tutorial-index">{this.props.mod.mod_index}</h2>
                <div style="align-self: center; margin-right: 15px;">
                    <VideoBlock
                        on_play={this.openLink}
                        url={this.props.mod.mod_link}
                        mod_key={this.props.mod.mod_key}
                        name={this.props.mod.mod_name}
                    >
                    </VideoBlock>
                </div>
                <div className="text-container">
                    <div className="title">{this.props.mod.mod_name}</div>
                    <div className="description ellipsis">{this.props.mod.mod_desc}</div>
                    <div className="tutorial-spacing"></div>
                    <div className="tutorial-block-details">
                        <Tags tags={this.getUsage()}></Tags>
                    </div>
                </div>
            </div>
        )
    }

}

export default NumberedVideoTutorial;
