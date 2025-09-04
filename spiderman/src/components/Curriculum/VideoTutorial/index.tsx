import { Component, h } from "preact";


import "../index.css";
import { PlayCB } from "../types";

interface VideoTutorialProps
{
    on_play: PlayCB,
    mod: any,
    times_viewed: number
}

export class VideoTutorial extends Component<VideoTutorialProps, any>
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

    openLink()
    {
        this.setState(
            { times_viewed: this.state.times_viewed + 1 }
        );

        this.props.on_play(this.props.mod.mod_key, this.props.mod.mod_link, this.props.mod.mod_name);
    }

    renderTags(tags)
    {
        return (
            tags.map((e) =>
            {
                let className = `tutorial-block-tags ${e.style}`
                return (
                    <div className={className}>{e.label}</div>
                )
            })
        )
    }

    render()
    {
        return (
            <div className="curriculum-box" onClick={() => { this.openLink(); }}>
                <div className="curriculum-title">
                    <div className="curriculum-name">{this.props.mod.mod_name}</div>
                </div>
                <div className="curriculum-details">
                    <div className="curriculum-description">{this.props.mod.mod_desc}</div>
                    <div className="tutorial-spacing"></div>
                    <div className="tutorial-block-details">
                        {this.renderTags(this.props.mod.mod_tags)}
                    </div>
                </div>
            </div>

        )
    }

}

export default VideoTutorial;
